import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AddCardDialog } from "~/components/add-card-dialog";
import { Pokeball } from "~/components/ui";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

export const metadata = { title: "Minha Coleção" };

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

const ACCENT_BY_LANG: Record<string, string> = {
  EN: "#E8603C", PT: "#5FB35A", JA: "#C85AA8", KO: "#5A6FD6",
  ZH: "#E6B92E", ES: "#E6B92E", FR: "#4F91D6", DE: "#9A8F82", IT: "#5FB35A",
};

const STRIPE =
  "repeating-linear-gradient(135deg, var(--surface-2) 0 8px, var(--surface) 8px 16px)";

export default async function MinhaColecaoPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const trpc = await api();
  const [progress, summary] = await Promise.all([
    trpc.userCard.progressBySet(),
    trpc.userCard.summary(),
  ]);

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-[13px] text-ink-soft">
          {summary.distinctSets} coleções em progresso · {summary.totalCopies} cartas
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <AddCardDialog />
          <Link
            href="/colecoes"
            className="inline-flex h-10 items-center gap-2 rounded-[11px] border-[1.5px] border-dashed border-line-strong bg-surface px-4 text-sm font-semibold transition-colors hover:border-red hover:text-red"
          >
            <Pokeball size={16} />
            Modo Booster
          </Link>
        </div>
      </div>

      {progress.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {progress.map((s) => {
            const accent = ACCENT_BY_LANG[s.language] ?? "#E8603C";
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
                className="flex cursor-pointer flex-col overflow-hidden rounded-card border border-line bg-surface transition-all hover:-translate-y-[3px] hover:shadow-[0_12px_30px_var(--shadow-strong)]"
              >
                {/* capa: cards empilhados — a carta da frente é a 1ª adicionada */}
                <div className="relative h-[128px] overflow-hidden">
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 26%, var(--surface)), var(--surface))`,
                    }}
                  />
                  {/* 2 cards atrás (sempre placeholders listrados) */}
                  <div
                    className="absolute -bottom-[22px] left-1/2 aspect-[63/88] w-[74px] -translate-x-1/2 -rotate-[8deg] rounded-lg border border-line-strong shadow-[0_4px_12px_var(--shadow)]"
                    style={{ background: STRIPE }}
                  />
                  <div
                    className="absolute -bottom-[18px] left-1/2 aspect-[63/88] w-[74px] -translate-x-1/2 rotate-[4deg] rounded-lg border border-line-strong shadow-[0_4px_12px_var(--shadow)]"
                    style={{ background: STRIPE }}
                  />
                  {/* Card da frente: 1ª carta adicionada, com imagem real se disponível */}
                  <div
                    className="absolute -bottom-[14px] left-1/2 aspect-[63/88] w-[76px] -translate-x-1/2 overflow-hidden rounded-lg border border-line-strong shadow-[0_6px_16px_var(--shadow)]"
                    title={s.firstCard?.name ?? undefined}
                  >
                    {s.firstCard?.image ? (
                      <Image
                        src={s.firstCard.image}
                        alt={s.firstCard.name}
                        width={76}
                        height={106}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div
                        className="flex h-full items-start justify-start p-1.5"
                        style={{
                          background:
                            "repeating-linear-gradient(135deg, var(--surface) 0 9px, var(--surface-2) 9px 18px)",
                        }}
                      >
                        <Pokeball size={14} />
                      </div>
                    )}
                  </div>
                  {(s.logoUrl || s.symbolUrl) && (
                    <Image
                      src={s.logoUrl ?? s.symbolUrl!}
                      alt=""
                      width={120}
                      height={48}
                      className="absolute right-3 top-3 max-h-8 w-auto object-contain opacity-80 mix-blend-luminosity"
                      unoptimized
                    />
                  )}
                </div>

                <div className="flex flex-col gap-[14px] p-[18px]">
                  <div className="flex items-center gap-[9px]">
                    <span
                      className="h-[9px] w-[9px] shrink-0 rounded-full"
                      style={{ background: accent }}
                    />
                    <div className="truncate font-display text-base font-bold tracking-[-0.02em]">
                      {s.name}
                    </div>
                  </div>
                  <div className="-mt-1.5 flex items-center gap-2 text-[13px] text-ink-faint">
                    {LANGUAGE_LABELS[s.language] ?? s.language}
                    <span className="font-mono">• {s.code}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-line pt-3">
                    <span className="font-mono text-[13px] text-ink-soft">
                      {s.ownedCards}/{s.totalCards}
                    </span>
                    <span className="font-mono text-sm font-semibold text-red">
                      {pct}%
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-panel border border-dashed border-line p-12 text-center">
      <Pokeball size={64} className="mx-auto" />
      <h2 className="mt-6 font-display text-xl font-bold">
        Sua coleção começa aqui
      </h2>
      <p className="mt-2 text-sm text-ink-faint">
        Cadastre cartas no <strong>Modo Booster</strong> ou pelo botão{" "}
        <strong>+ Adicionar carta</strong>.
      </p>
      <Link
        href="/colecoes"
        className="mt-6 inline-flex items-center gap-2 rounded-[11px] bg-red px-4 py-2.5 text-sm font-bold text-white hover:bg-red-deep"
      >
        <Pokeball size={16} /> Abrir Modo Booster
      </Link>
    </div>
  );
}
