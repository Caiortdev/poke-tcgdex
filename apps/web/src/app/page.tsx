import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "~/server/auth";

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 p-6 text-center">
      <div className="space-y-3">
        <h1 className="text-5xl font-bold tracking-tight">poke-tcg</h1>
        <p className="text-balance text-lg text-neutral-600 dark:text-neutral-400">
          A pokédex de cartas Pokémon TCG feita pro colecionador brasileiro.
        </p>
        <p className="text-sm text-neutral-500">
          Cartas de qualquer região, preços em real, e o cadastro mais rápido do mercado.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/sign-in"
          className="rounded-lg bg-neutral-900 px-6 py-3 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          Entrar / Criar conta
        </Link>
        <Link
          href="/colecoes"
          className="rounded-lg border border-neutral-300 px-6 py-3 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          Explorar coleções
        </Link>
      </div>

      <p className="text-xs text-neutral-400">
        Fase 0 ✅ — Fase 1 (MVP) em construção.
      </p>
    </main>
  );
}
