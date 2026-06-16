import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, Pokeball, ProgressBar } from "~/components/ui";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

export const metadata = { title: "Dashboard" };

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in?next=/dashboard");

  const trpc = await api();
  const [summary, progress] = await Promise.all([
    trpc.userCard.summary(),
    trpc.userCard.progressBySet(),
  ]);

  const topProgress = progress.slice(0, 5);

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-[18px]">
      {/* KPI row */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        <Card className="flex flex-col gap-[10px] p-[18px]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Patrimônio
          </span>
          <span className="font-display text-[30px] font-bold tracking-[-0.03em]">
            R$ —
          </span>
          <span className="font-mono text-xs text-ink-faint">
            preços em sync
          </span>
        </Card>
        <Card className="flex flex-col gap-[10px] p-[18px]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Cartas
          </span>
          <span className="font-display text-[30px] font-bold tracking-[-0.03em]">
            {summary.totalCopies}
          </span>
          <span className="font-mono text-xs text-ink-faint">
            {summary.distinctVariants} variantes únicas
          </span>
        </Card>
        <Card className="flex flex-col gap-[10px] p-[18px]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Coleções
          </span>
          <span className="font-display text-[30px] font-bold tracking-[-0.03em] text-gold">
            {summary.distinctSets}
          </span>
          <span className="font-mono text-xs text-ink-faint">em progresso</span>
        </Card>
        <Card className="flex flex-col gap-[10px] p-[18px]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Plano
          </span>
          <span className="font-display text-[30px] font-bold tracking-[-0.03em]">
            Free
          </span>
          <span className="font-mono text-xs text-ink-faint">
            upgrade em breve
          </span>
        </Card>
      </div>

      {/* main grid */}
      <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-[18px]">
          <Card className="rounded-panel p-[22px]">
            <div className="mb-[18px] flex items-start justify-between">
              <div>
                <div className="font-display text-[17px] font-bold">
                  Atalhos rápidos
                </div>
                <div className="mt-0.5 text-[13px] text-ink-faint">
                  Comece por aqui
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                href="/colecoes"
                className="group flex items-center gap-[14px] rounded-card border border-line p-[16px] transition-all hover:-translate-y-[2px] hover:border-red hover:shadow-[0_8px_24px_var(--shadow)]"
              >
                <Pokeball size={36} className="group-hover:animate-[pokespin_2s_linear_infinite]" />
                <div>
                  <div className="font-display text-base font-bold tracking-[-0.02em]">
                    Modo Booster
                  </div>
                  <div className="text-[12.5px] text-ink-faint">
                    11 cartas em &lt;60s
                  </div>
                </div>
              </Link>
              <Link
                href="/colecoes"
                className="group flex items-center gap-[14px] rounded-card border border-line p-[16px] transition-all hover:-translate-y-[2px] hover:border-line-strong hover:shadow-[0_8px_24px_var(--shadow)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-surface-2 text-xl">
                  📚
                </span>
                <div>
                  <div className="font-display text-base font-bold tracking-[-0.02em]">
                    Explorar coleções
                  </div>
                  <div className="text-[12.5px] text-ink-faint">
                    Todas as expansões
                  </div>
                </div>
              </Link>
              <Link
                href="/minha-colecao"
                className="group flex items-center gap-[14px] rounded-card border border-line p-[16px] transition-all hover:-translate-y-[2px] hover:border-line-strong hover:shadow-[0_8px_24px_var(--shadow)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-surface-2 text-xl">
                  ✨
                </span>
                <div>
                  <div className="font-display text-base font-bold tracking-[-0.02em]">
                    Minha Coleção
                  </div>
                  <div className="text-[12.5px] text-ink-faint">
                    {summary.distinctVariants} variantes
                  </div>
                </div>
              </Link>
              <Link
                href="/wishlist"
                className="group flex items-center gap-[14px] rounded-card border border-line p-[16px] transition-all hover:-translate-y-[2px] hover:border-line-strong hover:shadow-[0_8px_24px_var(--shadow)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-surface-2 text-xl">
                  ❤️
                </span>
                <div>
                  <div className="font-display text-base font-bold tracking-[-0.02em]">
                    Wishlist
                  </div>
                  <div className="text-[12.5px] text-ink-faint">
                    cartas que você quer
                  </div>
                </div>
              </Link>
            </div>
          </Card>

          <Card className="rounded-panel p-[22px]">
            <div className="mb-4 flex items-center justify-between">
              <div className="font-display text-[17px] font-bold">
                Movimentações do mercado
              </div>
              <span className="cursor-pointer text-[13px] text-ink-faint">
                em breve
              </span>
            </div>
            <div className="flex flex-col gap-3 rounded-card border border-dashed border-line p-6 text-center">
              <p className="text-sm text-ink-soft">
                Sync de preços em andamento — em breve mostraremos quais cartas
                da sua coleção valorizaram nos últimos 7 dias.
              </p>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-[18px]">
          {/* featured (foil border) */}
          <div
            className="overflow-hidden rounded-panel p-[2.5px] shadow-[0_12px_30px_color-mix(in_srgb,var(--gold)_22%,transparent)]"
            style={{
              background:
                "linear-gradient(130deg,#B98C36,#E7C66E,#B98C36,#E7C66E)",
            }}
          >
            <div className="flex items-center gap-[14px] rounded-[15px] bg-surface p-[18px]">
              <Pokeball size={48} spinning />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-gold">
                  ★ Próximo passo
                </div>
                <div className="my-[3px] font-display text-[19px] font-bold tracking-[-0.02em]">
                  Modo Booster
                </div>
                <div className="font-mono text-[13px] text-ink-soft">
                  Cadastre em batch &lt;60s
                </div>
              </div>
            </div>
          </div>

          <Card className="rounded-panel p-[22px]">
            <div className="mb-4 font-display text-[17px] font-bold">
              Progresso por set
            </div>
            {topProgress.length === 0 ? (
              <div className="rounded-card border border-dashed border-line p-4 text-center text-sm text-ink-faint">
                Nenhum set em progresso ainda.{" "}
                <Link href="/colecoes" className="text-red hover:underline">
                  Explorar coleções
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {topProgress.map((s) => {
                  const pct = s.totalCards
                    ? Math.min(
                        100,
                        Math.round((s.ownedCards / s.totalCards) * 100),
                      )
                    : 0;
                  return (
                    <Link
                      key={s.id}
                      href={`/colecoes/${s.code}`}
                      className="block"
                    >
                      <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                        <span className="flex items-center gap-2 font-semibold">
                          {(s.logoUrl || s.symbolUrl) && (
                            <Image
                              src={s.logoUrl ?? s.symbolUrl!}
                              alt=""
                              width={28}
                              height={14}
                              className="max-h-4 w-auto object-contain"
                              unoptimized
                            />
                          )}
                          <span className="truncate">{s.name}</span>
                          <span className="text-[10px] text-ink-faint">
                            {LANGUAGE_LABELS[s.language] ?? s.language}
                          </span>
                        </span>
                        <span className="font-mono text-ink-soft">
                          {s.ownedCards}/{s.totalCards}
                        </span>
                      </div>
                      <ProgressBar pct={pct} />
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
