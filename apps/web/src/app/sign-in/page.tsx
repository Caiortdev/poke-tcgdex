import { redirect } from "next/navigation";
import { Pokeball } from "~/components/ui";
import { auth, signIn } from "~/server/auth";
import { env } from "~/env";

export const metadata = { title: "Entrar" };

export default async function SignInPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  const isDev = env.NODE_ENV === "development";
  const hasResend = !!env.RESEND_API_KEY;
  const hasGoogle = !!env.GOOGLE_CLIENT_ID && !!env.GOOGLE_CLIENT_SECRET;

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-8 bg-paper p-6 text-ink">
      <div className="text-center">
        <Pokeball size={48} className="mx-auto" />
        <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em]">
          Entrar no poké<span className="text-red">·</span>tcg
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {isDev
            ? "Modo dev: qualquer e-mail funciona, sem senha."
            : "Use seu e-mail (link mágico) ou conta Google."}
        </p>
      </div>

      {isDev && (
        <form
          action={async (formData) => {
            "use server";
            const email = formData.get("email");
            if (typeof email !== "string" || !email) return;
            await signIn("dev", { email, redirectTo: "/dashboard" });
          }}
          className="flex w-full flex-col gap-3"
        >
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-semibold text-ink-soft">
              Dev login (sem senha)
            </span>
            <input
              type="email"
              name="email"
              required
              placeholder="voce@exemplo.com"
              defaultValue="dev@poketcg.local"
              className="h-[46px] rounded-[11px] border-[1.5px] border-line-strong bg-surface px-4 text-[15px] focus:border-red focus:outline-none focus:ring-4 focus:ring-red-soft"
            />
          </label>
          <button
            type="submit"
            className="h-[46px] rounded-[12px] bg-red text-base font-bold text-white shadow-[0_4px_14px_color-mix(in_srgb,var(--red)_35%,transparent)] hover:bg-red-deep"
          >
            Entrar
          </button>
          <p className="text-xs text-ink-faint">
            Criamos o usuário automaticamente na primeira vez.
          </p>
        </form>
      )}

      {(hasResend || hasGoogle) && (
        <div className="flex w-full items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
            ou
          </span>
          <div className="h-px flex-1 bg-line" />
        </div>
      )}

      {hasResend && (
        <form
          action={async (formData) => {
            "use server";
            const email = formData.get("email");
            if (typeof email !== "string" || !email) return;
            await signIn("resend", { email, redirectTo: "/dashboard" });
          }}
          className="flex w-full flex-col gap-3"
        >
          <input
            type="email"
            name="email"
            required
            placeholder="voce@exemplo.com"
            className="h-[46px] rounded-[11px] border-[1.5px] border-line-strong bg-surface px-4 text-[15px] focus:border-red focus:outline-none focus:ring-4 focus:ring-red-soft"
          />
          <button
            type="submit"
            className="h-[46px] rounded-[12px] bg-ink text-[15px] font-bold text-paper hover:opacity-90"
          >
            Enviar link mágico
          </button>
        </form>
      )}

      {hasGoogle && (
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
          }}
          className="w-full"
        >
          <button
            type="submit"
            className="h-[46px] w-full rounded-[12px] border-[1.5px] border-line-strong bg-surface text-[15px] font-semibold hover:border-ink hover:bg-surface-2"
          >
            Continuar com Google
          </button>
        </form>
      )}

      {!isDev && !hasResend && !hasGoogle && (
        <p className="text-center text-sm text-red-deep">
          Nenhum provedor de autenticação configurado.
        </p>
      )}
    </main>
  );
}
