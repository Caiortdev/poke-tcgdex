import { z } from "zod";
import { Language, Region } from "@poke-tcg/types";
import { createTRPCRouter, publicProcedure } from "../trpc";

export const setRouter = createTRPCRouter({
  /** Lista paginada de coleções (Sets), filtrável por idioma/região/ano. */
  list: publicProcedure
    .input(
      z.object({
        language: Language.optional(),
        region: Region.optional(),
        year: z.number().int().min(1996).max(2100).optional(),
        cursor: z.string().optional(),
        limit: z.number().int().min(1).max(300).default(60),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { language, region, year, cursor, limit } = input;
      const sets = await ctx.prisma.set.findMany({
        where: {
          ...(language ? { language } : {}),
          ...(region ? { region } : {}),
          ...(year
            ? {
                releaseDate: {
                  gte: new Date(`${year}-01-01`),
                  lt: new Date(`${year + 1}-01-01`),
                },
              }
            : {}),
        },
        orderBy: { releaseDate: "desc" },
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        select: {
          id: true,
          code: true,
          name: true,
          language: true,
          region: true,
          releaseDate: true,
          totalCards: true,
          symbolUrl: true,
          logoUrl: true,
          parent: { select: { logoUrl: true, symbolUrl: true } },
        },
      });

      let nextCursor: string | undefined;
      if (sets.length > limit) {
        const last = sets.pop();
        nextCursor = last?.id;
      }
      // Aplica fallback do pai EN quando o set regional não tem logo/symbol próprio
      const normalized = sets.map((s) => ({
        ...s,
        logoUrl: s.logoUrl ?? s.parent?.logoUrl ?? null,
        symbolUrl: s.symbolUrl ?? s.parent?.symbolUrl ?? null,
      }));
      return { sets: normalized, nextCursor };
    }),

  /** Detalhe de uma coleção pelo código (ex: "swsh3"). */
  byCode: publicProcedure
    .input(z.object({ code: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.set.findUnique({
        where: { code: input.code },
        include: {
          parent: true,
          regionalVersions: {
            select: { id: true, code: true, name: true, language: true },
          },
        },
      });
    }),
});
