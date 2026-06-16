import Image from "next/image";
import Link from "next/link";
import { Chip, Pokeball, ProgressBar, ProgressRing } from "~/components/ui";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

export const metadata = { title: "Coleções" };

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

// Cor de glow por idioma — fallback razoável quando não temos cor "real" do set
const ACCENT_BY_LANG: Record<string, string> = {
  EN: "#E8603C",
  PT: "#5FB35A",
  JA: "#C85AA8",
  KO: "#5A6FD6",
  ZH: "#E6B92E",
  ES: "#E6B92E",
  FR: "#4F91D6",
  DE: "#9A8F82",
  IT: "#5FB35A",
};

export default async function ColecoesPage() {
  const session = await auth();
  const trpc = await api();
  const { sets } = await trpc.set.list({ limit: 250 });

  // Se tem auth, busca progresso por set
  let progressMap = new Map<string, { owned: number; total: number }>();
  if (session?.user) {
    const progress = await trpc.userCard.progressBySet();
    progressMap = new Map(
      progress.map((p) => [
        p.id,
        { owned: p.ownedCards, total: p.totalCards },
      ]),
    );
  }

  // Datas pra filtros de era — agrupando por ano
  const years = Array.from(
    new Set(sets.map((s) => new Date(s.releaseDate).getFullYear())),
  ).sort((a, b) => b - a);

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-5">
      {sets.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {/* toolbar */}
          <div className="flex flex-wrap items-center gap-[10px]">
            <Chip active>Todas</Chip>
            {years.slice(0, 4).map((y) => (
              <Chip key={y}>{y}</Chip>
            ))}
            <span className="ml-auto inline-flex h-[34px] cursor-pointer items-center gap-[7px] rounded-[10px] border border-line-strong bg-surface px-[14px] text-[13px] font-semibold text-ink-soft">
              Ordenar: Lançamento ▾
            </span>
          </div>

          {/* grid */}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
            {sets.map((s) => {
              const accent = ACCENT_BY_LANG[s.language] ?? "#E8603C";
              const owned = progressMap.get(s.id)?.owned ?? 0;
              const total = s.totalCards;
              const pct = total ? Math.min(100, Math.round((owned / total) * 100)) : 0;
              return (
                <Link
                  key={s.id}
                  href={`/colecoes/${s.code}`}
                  className="flex cursor-pointer flex-col overflow-hidden rounded-card border border-line bg-surface transition-all hover:-translate-y-[3px] hover:border-line-strong hover:shadow-[0_12px_30px_var(--shadow-strong)]"
                >
                  {/* banner com glow radial */}
                  <div
                    style={{
                      background: `radial-gradient(130% 150% at 50% 0%, color-mix(in srgb, ${accent} 32%, #15110E), #100D0B 78%)`,
                    }}
                  >
                    <div className="relative flex h-[126px] items-center justify-center p-[18px]">
                      {s.logoUrl ? (
                        <Image
                          src={s.logoUrl}
                          alt={s.name}
                          width={241}
                          height={94}
                          className="max-h-[82px] w-auto object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,.5)]"
                          unoptimized
                        />
                      ) : s.symbolUrl ? (
                        <div className="flex flex-col items-center gap-2">
                          <Image
                            src={s.symbolUrl}
                            alt={s.name}
                            width={56}
                            height={56}
                            className="h-12 w-12 object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,.5)]"
                            unoptimized
                          />
                          <div className="text-center font-display text-sm font-bold leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.6)]">
                            {s.name}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-[11px]">
                          <Pokeball
                            size={40}
                            className="opacity-[0.85] [border-color:rgba(255,255,255,.85)]"
                          />
                          <div className="text-center font-display text-xs font-bold leading-tight text-white/85">
                            {s.name}
                          </div>
                        </div>
                      )}
                      <span className="absolute right-3 top-3 inline-flex h-[22px] items-center rounded-[7px] bg-black/40 px-[10px] font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-white/80">
                        {LANGUAGE_LABELS[s.language] ?? s.language}
                      </span>
                    </div>
                  </div>

                  {/* corpo */}
                  <div className="flex flex-col gap-[14px] p-[18px]">
                    <div className="font-display text-[20px] font-bold leading-[1.1] tracking-[-0.025em]">
                      {s.name}
                    </div>
                    <div className="flex items-center justify-between gap-[10px]">
                      <div className="flex min-w-0 items-center gap-[7px]">
                        <span className="font-mono text-[11px] text-ink-faint">
                          {new Date(s.releaseDate).getFullYear()}
                        </span>
                        <span className="whitespace-nowrap rounded-md border border-line bg-surface-2 px-[7px] py-px text-[11px] text-ink-soft">
                          {s.code}
                        </span>
                      </div>
                      <span className="whitespace-nowrap font-mono text-[13px] font-semibold text-ink-soft">
                        {total} cartas
                      </span>
                    </div>
                    <div className="flex items-center gap-[14px] pt-0.5">
                      <ProgressRing pct={pct} />
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 font-mono text-[13px] text-ink-soft">
                          {owned}/{total} possuídas
                        </div>
                        <ProgressBar pct={pct} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-panel border border-dashed border-line p-12 text-center">
      <Pokeball size={64} className="mx-auto" />
      <h2 className="mt-6 font-display text-lg font-bold">
        Nenhuma coleção sincronizada
      </h2>
      <p className="mt-2 text-sm text-ink-faint">
        Em desenvolvimento, dispare o sync inicial:
      </p>
      <pre className="mx-auto mt-3 inline-block rounded-md bg-surface-2 px-3 py-1.5 font-mono text-xs text-ink-soft">
        curl -X POST http://localhost:3001/api/dev/trigger-sync
      </pre>
    </div>
  );
}
