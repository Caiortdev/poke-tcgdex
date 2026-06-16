import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";

export const pokemonRouter = createTRPCRouter({
  /**
   * Cartas que tem aquele Pokémon no nome.
   * Heurística simples: match em `name_normalized` por contém.
   * Funciona pra "Charizard", "Charizard ex", "Mega Charizard X", etc.
   */
  cardsByName: publicProcedure
    .input(
      z.object({
        name: z.string().min(2).max(40),
        limit: z.number().int().min(1).max(60).default(36),
      }),
    )
    .query(async ({ ctx, input }) => {
      const normalized = input.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "");

      // Tenta match de palavra inteira primeiro pra evitar "Charizard"
      // pegando "Charcadet". `nameNormalized` é lowercased+accent-stripped.
      const cards = await ctx.prisma.card.findMany({
        where: {
          OR: [
            { nameNormalized: { startsWith: `${normalized} ` } },
            { nameNormalized: { startsWith: `${normalized}'` } },
            { nameNormalized: { endsWith: ` ${normalized}` } },
            { nameNormalized: { contains: ` ${normalized} ` } },
            { nameNormalized: { equals: normalized } },
          ],
          supertype: "Pokemon",
        },
        take: input.limit,
        orderBy: [{ rarityOrder: "desc" }, { name: "asc" }],
        select: {
          id: true,
          number: true,
          name: true,
          rarity: true,
          imageSmall: true,
          set: {
            select: {
              code: true,
              name: true,
              language: true,
              releaseDate: true,
            },
          },
          variants: {
            select: { id: true, treatment: true },
            take: 1,
            orderBy: { treatment: "asc" },
          },
        },
      });

      return cards;
    }),
});
