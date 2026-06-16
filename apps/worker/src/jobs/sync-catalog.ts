import type { Job } from "bullmq";
import type { SyncCatalogPayload } from "@poke-tcg/queue";
import { prisma } from "../lib/db";
import { tcgdex, type TcgdexLanguage } from "../lib/tcgdex";
import { ensureBucket, mirrorImage } from "../lib/minio";
import {
  categoryToSupertype,
  languageToRegion,
  normalizeName,
  rarityOrder,
  tcgdexLangToEnum,
  variantsToTreatments,
} from "../lib/mappers";
import { logger } from "../lib/logger";

const DEFAULT_LANGUAGES: TcgdexLanguage[] = ["en"];

/** Quantos cards processar em paralelo dentro de cada set. */
const CARD_CONCURRENCY = 8;

/**
 * Sincroniza o catálogo (Sets + Cards + CardVariants) com TCGdex.
 *
 * Estratégia de performance:
 * - Sync inicial usa **URL direta do CDN TCGdex** (sem mirror MinIO) — 20x mais rápido
 * - Cards processados em **batches paralelos** dentro de cada set
 * - O mirror pra MinIO pode ser disparado depois como job separado
 *
 * Job payload pode passar `mirrorImages: true` pra rodar o mirror inline,
 * mas o default é `false` pra velocidade.
 */
export async function syncCatalog(
  job: Job<SyncCatalogPayload & { mirrorImages?: boolean }>,
) {
  const shouldMirror = job.data.mirrorImages === true;
  if (shouldMirror) await ensureBucket();

  const languages = (job.data.languages?.length
    ? job.data.languages
    : DEFAULT_LANGUAGES) as TcgdexLanguage[];
  const setCodeFilter = job.data.setCodes;

  let totalSets = 0;
  let totalCards = 0;
  let totalVariants = 0;

  for (const lang of languages) {
    const langEnum = tcgdexLangToEnum(lang);
    const region = languageToRegion(langEnum);

    const sets = await tcgdex.listSets(lang);
    const ordered = sets
      .filter((s) => (setCodeFilter ? setCodeFilter.includes(s.id) : true))
      .reverse(); // novos primeiro

    logger.info({ language: lang, total: ordered.length }, "sets a processar");

    for (const setBrief of ordered) {
      const setStart = Date.now();
      let full;
      try {
        full = await tcgdex.getSet(lang, setBrief.id);
      } catch (err) {
        logger.warn({ err, setId: setBrief.id }, "set fetch failed, skipping");
        continue;
      }

      // 1) Set pai (EN) é resolvido sempre que possível.
      const parent =
        langEnum === "EN"
          ? null
          : await prisma.set.findUnique({
              where: { code: `${full.id}-EN` },
            });

      const release = full.releaseDate ? new Date(full.releaseDate) : new Date();
      const setLogoUrl = full.logo ? `${full.logo}.webp` : null;
      const setSymbolUrl = full.symbol ? `${full.symbol}.webp` : null;

      const set = await prisma.set.upsert({
        where: { code: `${full.id}-${langEnum}` },
        create: {
          code: `${full.id}-${langEnum}`,
          name: full.name,
          language: langEnum,
          region,
          releaseDate: release,
          totalCards: full.cardCount.official ?? full.cardCount.total ?? 0,
          symbolUrl: setSymbolUrl,
          logoUrl: setLogoUrl,
          externalIds: { tcgdex: full.id },
          parentSetId: parent?.id ?? null,
        },
        update: {
          name: full.name,
          totalCards: full.cardCount.official ?? full.cardCount.total ?? 0,
          symbolUrl: setSymbolUrl,
          logoUrl: setLogoUrl,
          externalIds: { tcgdex: full.id },
          parentSetId: parent?.id ?? null,
        },
      });
      totalSets++;

      // 2) Processa cards em batches paralelos
      let processedCards = 0;
      let processedVariants = 0;

      for (let i = 0; i < full.cards.length; i += CARD_CONCURRENCY) {
        const batch = full.cards.slice(i, i + CARD_CONCURRENCY);
        const results = await Promise.allSettled(
          batch.map(async (cardBrief) => {
            const cardFull = await tcgdex.getCard(lang, cardBrief.id);
            const treatments = variantsToTreatments(cardFull.variants);

            // Imagens: direto do CDN TCGdex (rápido).
            // Mirror pro MinIO só se shouldMirror=true.
            let imageSmall: string | undefined;
            let imageLarge: string | undefined;
            if (cardFull.image) {
              if (shouldMirror) {
                const baseKey = `cards/${full.id}/${cardBrief.localId}`;
                imageSmall = await mirrorImage(
                  `${cardFull.image}/low.webp`,
                  `${baseKey}-small.webp`,
                );
                imageLarge = await mirrorImage(
                  `${cardFull.image}/high.webp`,
                  `${baseKey}-large.webp`,
                );
              } else {
                imageSmall = `${cardFull.image}/low.webp`;
                imageLarge = `${cardFull.image}/high.webp`;
              }
            }

            const card = await prisma.card.upsert({
              where: {
                setId_number: { setId: set.id, number: cardBrief.localId },
              },
              create: {
                setId: set.id,
                number: cardBrief.localId,
                name: cardFull.name,
                nameNormalized: normalizeName(cardFull.name),
                supertype: categoryToSupertype(cardFull.category),
                types: cardFull.types ?? [],
                hp: cardFull.hp ?? null,
                rarity: cardFull.rarity ?? null,
                rarityOrder: rarityOrder(cardFull.rarity),
                artist: cardFull.illustrator ?? null,
                imageSmall: imageSmall ?? null,
                imageLarge: imageLarge ?? null,
              },
              update: {
                name: cardFull.name,
                nameNormalized: normalizeName(cardFull.name),
                supertype: categoryToSupertype(cardFull.category),
                types: cardFull.types ?? [],
                hp: cardFull.hp ?? null,
                rarity: cardFull.rarity ?? null,
                rarityOrder: rarityOrder(cardFull.rarity),
                artist: cardFull.illustrator ?? null,
                ...(imageSmall ? { imageSmall } : {}),
                ...(imageLarge ? { imageLarge } : {}),
              },
            });

            for (const v of treatments) {
              await prisma.cardVariant.upsert({
                where: {
                  cardId_treatment_isFirstEdition: {
                    cardId: card.id,
                    treatment: v.treatment,
                    isFirstEdition: v.isFirstEdition,
                  },
                },
                create: {
                  cardId: card.id,
                  treatment: v.treatment,
                  isFirstEdition: v.isFirstEdition,
                },
                update: {},
              });
              processedVariants++;
            }
            processedCards++;
          }),
        );

        // Loga rejeitadas (sem parar o set inteiro)
        for (const r of results) {
          if (r.status === "rejected") {
            logger.warn({ err: r.reason }, "card sync failed (skipped)");
          }
        }
      }

      totalCards += processedCards;
      totalVariants += processedVariants;

      const elapsedMs = Date.now() - setStart;
      logger.info(
        {
          setCode: full.id,
          language: lang,
          cards: processedCards,
          variants: processedVariants,
          ms: elapsedMs,
        },
        "set synced",
      );
    }
  }

  return { totalSets, totalCards, totalVariants };
}
