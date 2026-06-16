import type { Metadata } from "next";
import { TRPCReactProvider } from "~/trpc/react";
import { display, sans, mono } from "./fonts";
import { ThemeBoot } from "~/components/theme-boot";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "poké·tcg",
    template: "%s | poké·tcg",
  },
  description:
    "Pokédex de cartas Pokémon TCG focada no colecionador brasileiro. Cadastre qualquer carta de qualquer região, com preço no mercado correto.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeBoot />
      </head>
      <body>
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </body>
    </html>
  );
}
