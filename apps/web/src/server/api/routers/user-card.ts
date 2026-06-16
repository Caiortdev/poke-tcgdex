import { z } from "zod";
import { Condition } from "@poke-tcg/types";
import { createTRPCRouter, protectedProcedure } from "../trpc";

const conditionInput = z.union([z.literal("NM"), z.literal("LP"), z.literal("MP"), z.literal("HP"), z.literal("DMG")]);

export const userCardRouter = createTRPCRouter({
  /**
   * Adiciona uma cópia. Se já existir UserCardCopy com mesma
   * (user, variant, condition), incrementa quantity em vez de duplicar.
   */
  add: protectedProcedure
    .input(
      z.object({
        cardVariantId: z.string(),
        quantity: z.number().int().min(1).max(99).default(1),
        condition: conditionInput.default("NM"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const existing = await ctx.prisma.userCardCopy.findFirst({
        where: {
          userId,
          cardVariantId: input.cardVariantId,
          condition: input.condition,
          isGraded: false,
        },
      });

      if (existing) {
        return ctx.prisma.userCardCopy.update({
          where: { id: existing.id },
          data: { quantity: { increment: input.quantity } },
        });
      }
      return ctx.prisma.userCardCopy.create({
        data: {
          userId,
          cardVariantId: input.cardVariantId,
          quantity: input.quantity,
          condition: input.condition,
        },
      });
    }),

  /**
   * Adiciona várias cartas de uma vez (usado pelo Modo Booster).
   * Faz upsert por (user, variant, condition): se já existe, soma quantity.
   */
  bulkAdd: protectedProcedure
    .input(
      z.object({
        entries: z
          .array(
            z.object({
              cardVariantId: z.string(),
              quantity: z.number().int().min(1).max(99),
              condition: conditionInput.default("NM"),
            }),
          )
          .min(1)
          .max(200),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const result = await ctx.prisma.$transaction(async (tx) => {
        let added = 0;
        for (const entry of input.entries) {
          const existing = await tx.userCardCopy.findFirst({
            where: {
              userId,
              cardVariantId: entry.cardVariantId,
              condition: entry.condition,
              isGraded: false,
            },
          });
          if (existing) {
            await tx.userCardCopy.update({
              where: { id: existing.id },
              data: { quantity: { increment: entry.quantity } },
            });
          } else {
            await tx.userCardCopy.create({
              data: {
                userId,
                cardVariantId: entry.cardVariantId,
                quantity: entry.quantity,
                condition: entry.condition,
              },
            });
          }
          added += entry.quantity;
        }
        return added;
      });

      return { added: result };
    }),

  /** Remove 1 cópia (decrementa). Quando chega a 0, deleta a linha. */
  decrement: protectedProcedure
    .input(z.object({ userCardCopyId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const copy = await ctx.prisma.userCardCopy.findFirst({
        where: { id: input.userCardCopyId, userId },
      });
      if (!copy) throw new Error("Cópia não encontrada");
      if (copy.quantity <= 1) {
        return ctx.prisma.userCardCopy.delete({ where: { id: copy.id } });
      }
      return ctx.prisma.userCardCopy.update({
        where: { id: copy.id },
        data: { quantity: { decrement: 1 } },
      });
    }),

  /** Remove todas as cópias dessa CardVariant pro usuário. */
  removeAllForVariant: protectedProcedure
    .input(z.object({ cardVariantId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.userCardCopy.deleteMany({
        where: { userId: ctx.session.user.id, cardVariantId: input.cardVariantId },
      });
    }),

  /**
   * Soma de cópias por CardVariant pro usuário logado.
   * Usado pelo indicador "Você tem: Nx" no detalhe da carta.
   */
  countByVariants: protectedProcedure
    .input(z.object({ cardVariantIds: z.array(z.string()).max(50) }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.prisma.userCardCopy.groupBy({
        by: ["cardVariantId"],
        where: {
          userId: ctx.session.user.id,
          cardVariantId: { in: input.cardVariantIds },
        },
        _sum: { quantity: true },
      });
      return Object.fromEntries(
        rows.map((r) => [r.cardVariantId, r._sum.quantity ?? 0]),
      );
    }),

  /**
   * Progresso da coleção do usuário agrupado por Set:
   * - cards distintos possuídos
   * - cards distintos no set
   * - total de cópias
   */
  progressBySet: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    // 1) cards distintos possuídos por set
    const owned = await ctx.prisma.$queryRaw<
      Array<{ set_id: string; owned_cards: bigint; total_copies: bigint }>
    >`
      SELECT
        c.set_id,
        COUNT(DISTINCT c.id)::bigint AS owned_cards,
        COALESCE(SUM(ucc.quantity), 0)::bigint AS total_copies
      FROM user_card_copies ucc
      JOIN card_variants cv ON cv.id = ucc.card_variant_id
      JOIN cards c ON c.id = cv.card_id
      WHERE ucc.user_id = ${userId}
      GROUP BY c.set_id
    `;

    if (owned.length === 0) return [];

    const setIds = owned.map((o) => o.set_id);
    const [sets, firstCards] = await Promise.all([
      ctx.prisma.set.findMany({
        where: { id: { in: setIds } },
        select: {
          id: true,
          code: true,
          name: true,
          language: true,
          totalCards: true,
          logoUrl: true,
          symbolUrl: true,
          parent: { select: { logoUrl: true, symbolUrl: true } },
        },
      }),
      // Primeira carta adicionada por set (DISTINCT ON é PG)
      ctx.prisma.$queryRaw<
        Array<{
          set_id: string;
          image_small: string | null;
          card_name: string;
          card_number: string;
        }>
      >`
        SELECT DISTINCT ON (c.set_id)
          c.set_id,
          c.image_small,
          c.name AS card_name,
          c.number AS card_number
        FROM user_card_copies ucc
        JOIN card_variants cv ON cv.id = ucc.card_variant_id
        JOIN cards c ON c.id = cv.card_id
        WHERE ucc.user_id = ${userId}
          AND c.set_id = ANY(${setIds}::text[])
        ORDER BY c.set_id, ucc.created_at ASC
      `,
    ]);

    const firstCardBySet = new Map(
      firstCards.map((f) => [
        f.set_id,
        {
          image: f.image_small,
          name: f.card_name,
          number: f.card_number,
        },
      ]),
    );

    return owned
      .map((o) => {
        const s = sets.find((x) => x.id === o.set_id);
        if (!s) return null;
        return {
          ...s,
          logoUrl: s.logoUrl ?? s.parent?.logoUrl ?? null,
          symbolUrl: s.symbolUrl ?? s.parent?.symbolUrl ?? null,
          ownedCards: Number(o.owned_cards),
          totalCopies: Number(o.total_copies),
          firstCard: firstCardBySet.get(o.set_id) ?? null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.ownedCards - a.ownedCards);
  }),

  /** Resumo top-level pro dashboard. */
  summary: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;
    const [agg, distinctCards, distinctSets] = await Promise.all([
      ctx.prisma.userCardCopy.aggregate({
        where: { userId },
        _sum: { quantity: true },
      }),
      ctx.prisma.userCardCopy.findMany({
        where: { userId },
        distinct: ["cardVariantId"],
        select: { cardVariantId: true },
      }),
      ctx.prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT c.set_id)::bigint AS count
        FROM user_card_copies ucc
        JOIN card_variants cv ON cv.id = ucc.card_variant_id
        JOIN cards c ON c.id = cv.card_id
        WHERE ucc.user_id = ${userId}
      `,
    ]);
    return {
      totalCopies: agg._sum.quantity ?? 0,
      distinctVariants: distinctCards.length,
      distinctSets: Number(distinctSets[0]?.count ?? 0n),
    };
  }),
});

export type ConditionLike = z.infer<typeof Condition>;
