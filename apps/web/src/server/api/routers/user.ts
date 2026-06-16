import { z } from "zod";
import { Currency, Language, PriceSource } from "@poke-tcg/types";
import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "../trpc";

export const userRouter = createTRPCRouter({
  /** Ping pra testar conexão sem precisar de DB. */
  ping: publicProcedure.query(() => ({
    ok: true,
    ts: new Date().toISOString(),
    msg: "pong from tRPC",
  })),

  /** Retorna o usuário logado. */
  me: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.user.findUnique({
      where: { id: ctx.session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        image: true,
        preferredLanguage: true,
        preferredCurrency: true,
        preferredPriceSource: true,
        planTier: true,
        isPublic: true,
        onboardingCompletedAt: true,
      },
    });
  }),

  /** Atualiza preferências (idioma/moeda/fonte de preço/perfil público). */
  updatePreferences: protectedProcedure
    .input(
      z.object({
        preferredLanguage: Language.optional(),
        preferredCurrency: Currency.optional(),
        preferredPriceSource: PriceSource.optional(),
        username: z
          .string()
          .min(3)
          .max(20)
          .regex(/^[a-z0-9_-]+$/i, "Apenas letras, números, hífen e underline")
          .nullish(),
        isPublic: z.boolean().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.user.update({
        where: { id: ctx.session.user.id },
        data: {
          ...(input.preferredLanguage
            ? { preferredLanguage: input.preferredLanguage }
            : {}),
          ...(input.preferredCurrency
            ? { preferredCurrency: input.preferredCurrency }
            : {}),
          ...(input.preferredPriceSource
            ? { preferredPriceSource: input.preferredPriceSource }
            : {}),
          ...(input.username !== undefined
            ? { username: input.username }
            : {}),
          ...(input.isPublic !== undefined
            ? { isPublic: input.isPublic }
            : {}),
        },
      });
    }),

  /** Marca onboarding como concluído. */
  completeOnboarding: protectedProcedure
    .input(
      z.object({
        preferredLanguage: Language,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.user.update({
        where: { id: ctx.session.user.id },
        data: {
          preferredLanguage: input.preferredLanguage,
          onboardingCompletedAt: new Date(),
        },
      });
    }),
});
