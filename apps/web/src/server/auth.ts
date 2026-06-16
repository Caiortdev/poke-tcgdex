import "server-only";
import NextAuth, { type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { z } from "zod";
import { prisma } from "./db";
import { env } from "~/env";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string | null;
      planTier: "free" | "premium";
      preferredLanguage: string;
      preferredCurrency: string;
    } & DefaultSession["user"];
  }
}

const isDev = env.NODE_ENV === "development";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const providers: any[] = [];

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    }),
  );
}

if (env.RESEND_API_KEY) {
  providers.push(
    Resend({
      apiKey: env.RESEND_API_KEY,
      from: env.EMAIL_FROM,
    }),
  );
}

if (isDev) {
  providers.push(
    Credentials({
      id: "dev",
      name: "Dev login",
      credentials: {
        email: { label: "E-mail", type: "email" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({ email: z.string().email() })
          .safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        let user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          user = await prisma.user.create({
            data: {
              email,
              name: email.split("@")[0] ?? null,
              emailVerified: new Date(),
            },
          });
        }
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          image: user.image ?? null,
        };
      },
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: env.NEXTAUTH_SECRET,
  // JWT strategy é obrigatório quando se usa Credentials.
  // O PrismaAdapter ainda cuida da criação de User pros providers OAuth.
  session: { strategy: "jwt" },
  providers,
  pages: {
    signIn: "/sign-in",
    verifyRequest: "/sign-in/check-email",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      const userId = (token as { userId?: string }).userId;
      if (!userId) return session;

      const u = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          username: true,
          planTier: true,
          preferredLanguage: true,
          preferredCurrency: true,
        },
      });
      if (!u) return session;

      session.user = {
        id: u.id,
        email: u.email,
        name: u.name,
        image: u.image,
        username: u.username,
        planTier: u.planTier,
        preferredLanguage: u.preferredLanguage,
        preferredCurrency: u.preferredCurrency,
      };
      return session;
    },
  },
});
