import { z } from "zod";
import { Currency, Priority } from "@poke-tcg/types";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const wishlistRouter = createTRPCRouter({
  /** Adiciona variante à wishlist (upsert por user+variant). */
  add: protectedProcedure
    .input(
      z.object({
        cardVariantId: z.string(),
        priority: Priority.default("med"),
        acceptsAnyVariant: z.boolean().default(false),
        maxPrice: z.number().nonnegative().optional(),
        maxPriceCurrency: Currency.optional(),
        notes: z.string().max(500).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      return ctx.prisma.wishlistItem.upsert({
        where: {
          userId_cardVariantId: { userId, cardVariantId: input.cardVariantId },
        },
        create: {
          userId,
          cardVariantId: input.cardVariantId,
          priority: input.priority,
          acceptsAnyVariant: input.acceptsAnyVariant,
          maxPrice: input.maxPrice ?? null,
          maxPriceCurrency: input.maxPriceCurrency ?? null,
          notes: input.notes ?? null,
        },
        update: {
          priority: input.priority,
          acceptsAnyVariant: input.acceptsAnyVariant,
          maxPrice: input.maxPrice ?? null,
          maxPriceCurrency: input.maxPriceCurrency ?? null,
          notes: input.notes ?? null,
        },
      });
    }),

  remove: protectedProcedure
    .input(z.object({ cardVariantId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.wishlistItem.deleteMany({
        where: {
          userId: ctx.session.user.id,
          cardVariantId: input.cardVariantId,
        },
      });
    }),

  /** Verifica quais das variantes recebidas estão na wishlist do user. */
  isInWishlist: protectedProcedure
    .input(z.object({ cardVariantIds: z.array(z.string()).max(50) }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.prisma.wishlistItem.findMany({
        where: {
          userId: ctx.session.user.id,
          cardVariantId: { in: input.cardVariantIds },
        },
        select: { cardVariantId: true, priority: true },
      });
      return Object.fromEntries(
        rows.map((r) => [r.cardVariantId, r.priority]),
      );
    }),

  /** Lista a wishlist do user agrupada por prioridade. */
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.wishlistItem.findMany({
      where: { userId: ctx.session.user.id },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      include: {
        cardVariant: {
          include: {
            card: {
              include: {
                set: {
                  select: { code: true, name: true, language: true },
                },
              },
            },
          },
        },
      },
    });
  }),
});
