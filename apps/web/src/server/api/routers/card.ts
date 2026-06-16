import { z } from "zod";
import { Language, parseCardNumber } from "@poke-tcg/types";
import { createTRPCRouter, publicProcedure } from "../trpc";

function normalize(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

export const cardRouter = createTRPCRouter({
  /** Lista cartas de um set (paginação cursor). */
  listInSet: publicProcedure
    .input(
      z.object({
        setCode: z.string(),
        cursor: z.string().optional(),
        limit: z.number().int().min(1).max(300).default(60),
      }),
    )
    .query(async ({ ctx, input }) => {
      const set = await ctx.prisma.set.findUnique({
        where: { code: input.setCode },
        select: { id: true },
      });
      if (!set) return { cards: [], nextCursor: undefined };

      const cards = await ctx.prisma.card.findMany({
        where: { setId: set.id },
        orderBy: [{ rarityOrder: "desc" }, { number: "asc" }],
        take: input.limit + 1,
        ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
        select: {
          id: true,
          number: true,
          name: true,
          rarity: true,
          imageSmall: true,
          imageLarge: true,
          variants: {
            select: { id: true, treatment: true, isFirstEdition: true },
          },
        },
      });

      let nextCursor: string | undefined;
      if (cards.length > input.limit) {
        const last = cards.pop();
        nextCursor = last?.id;
      }
      return { cards, nextCursor };
    }),

  /** Detalhe completo da carta pra página /cards/[setCode]/[number]. */
  bySetAndNumber: publicProcedure
    .input(z.object({ setCode: z.string(), number: z.string() }))
    .query(async ({ ctx, input }) => {
      const set = await ctx.prisma.set.findUnique({
        where: { code: input.setCode },
        select: { id: true, parentSetId: true, language: true },
      });
      if (!set) return null;

      const card = await ctx.prisma.card.findUnique({
        where: { setId_number: { setId: set.id, number: input.number } },
        include: {
          set: true,
          variants: {
            orderBy: { treatment: "asc" },
          },
        },
      });
      if (!card) return null;

      // Cross-idioma: outras versões dessa mesma carta em outros sets relacionados
      const parentId = set.parentSetId ?? card.setId;
      const otherVersions = await ctx.prisma.card.findMany({
        where: {
          number: card.number,
          id: { not: card.id },
          set: {
            OR: [{ id: parentId }, { parentSetId: parentId }],
          },
        },
        include: {
          set: {
            select: { code: true, name: true, language: true },
          },
        },
        take: 9,
      });

      return { card, otherVersions };
    }),

  /** Busca global (header). Autocomplete cross-idioma por nome. */
  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(1).max(60),
        limit: z.number().int().min(1).max(20).default(10),
        languageFilter: Language.optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const q = normalize(input.query);
      return ctx.prisma.card.findMany({
        where: {
          nameNormalized: { contains: q },
          ...(input.languageFilter
            ? { set: { language: input.languageFilter } }
            : {}),
        },
        take: input.limit,
        orderBy: [{ rarityOrder: "desc" }, { name: "asc" }],
        select: {
          id: true,
          number: true,
          name: true,
          rarity: true,
          imageSmall: true,
          set: { select: { code: true, name: true, language: true } },
        },
      });
    }),

  /**
   * Cadastro guiado (adicionar carta avulsa).
   * Combina busca por nome (pg_trgm) + filtro por número parcial + set.
   * Aceita formatos: "125", "125/197", "/197", "SVI 125".
   */
  searchByNameAndNumber: publicProcedure
    .input(
      z.object({
        name: z.string().min(1).max(60),
        number: z.string().optional(),
        setCode: z.string().optional(),
        preferredLanguage: Language.optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const q = normalize(input.name);
      const parsed = input.number ? parseCardNumber(input.number) : {};

      // Filtros por número (suporta partial + total)
      const numberFilter: { number?: object } = {};
      if (parsed.number && parsed.total) {
        numberFilter.number = {
          in: [parsed.number, `${parsed.number}/${parsed.total}`],
        };
      } else if (parsed.number) {
        numberFilter.number = { startsWith: parsed.number };
      } else if (parsed.total) {
        numberFilter.number = { endsWith: `/${parsed.total}` };
      }

      const setFilter = parsed.setCode ?? input.setCode;

      const cards = await ctx.prisma.card.findMany({
        where: {
          nameNormalized: { contains: q },
          ...(numberFilter.number ? { number: numberFilter.number } : {}),
          ...(setFilter ? { set: { code: setFilter } } : {}),
        },
        take: 20,
        orderBy: [{ rarityOrder: "desc" }],
        select: {
          id: true,
          number: true,
          name: true,
          rarity: true,
          imageSmall: true,
          set: { select: { code: true, name: true, language: true, releaseDate: true } },
          variants: {
            select: { id: true, treatment: true, isFirstEdition: true },
          },
        },
      });

      // Ordenação secundária no JS: idioma preferido primeiro, depois recência
      if (input.preferredLanguage) {
        cards.sort((a, b) => {
          const aIsPref = a.set.language === input.preferredLanguage ? 1 : 0;
          const bIsPref = b.set.language === input.preferredLanguage ? 1 : 0;
          if (aIsPref !== bIsPref) return bIsPref - aIsPref;
          return (
            new Date(b.set.releaseDate).getTime() -
            new Date(a.set.releaseDate).getTime()
          );
        });
      }

      return cards;
    }),
});
