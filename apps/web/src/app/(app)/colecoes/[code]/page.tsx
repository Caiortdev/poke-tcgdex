import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BoosterMode } from "~/components/booster/booster-mode";
import { CardsGrid } from "~/components/cards-grid";
import { Card, Pokeball, ProgressRing } from "~/components/ui";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ booster?: string; added?: string }>;
};

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

const ACCENT_BY_LANG: Record<string, string> = {
  EN: "#E8603C", PT: "#5FB35A", JA: "#C85AA8", KO: "#5A6FD6",
  ZH: "#E6B92E", ES: "#E6B92E", FR: "#4F91D6", DE: "#9A8F82", IT: "#5FB35A",
};

export async function generateMetadata({ params }: Props) {
  const { code } = await params;
  const trpc = await api();
  const set = await trpc.set.byCode({ code });
  if (!set) return { title: "Coleção não encontrada" };
  return {
    title: set.name,
    description: `Coleção ${set.name} (${set.language}) — ${set.totalCards} cartas`,
  };
}

export default async function SetDetailPage({ params, searchParams }: Props) {
  const { code } = await params;
  const { booster, added } = await searchParams;
  const trpc = await api();
  const [set, { cards }] = await Promise.all([
    trpc.set.byCode({ code }),
    trpc.card.listInSet({ setCode: code, limit: 250 }),
  ]);

  if (!set) notFound();

  // Modo Booster — pega o setCode da URL e renderiza o overlay
  if (booster === "1") {
    const session = await auth();
    if (!session?.user) {
      // redirect login
      return (
        <div className="rounded-card border border-dashed border-line p-12 text-center">
          <p>Você precisa estar logado pra usar o Modo Booster.</p>
          <Link
            href="/sign-in"
            className="mt-4 inline-flex rounded-[11px] bg-red px-4 py-2 text-sm font-bold text-white"
          >
            Entrar
          </Link>
        </div>
      );
    }
    return (
      <BoosterMode
        set={{
          code: set.code,
          name: set.name,
          language: set.language,
          totalCards: set.totalCards,
        }}
        cards={cards}
      />
    );
  }

  const accent = ACCENT_BY_LANG[set.language] ?? "#E8603C";

  // Conta cartas possuídas
  let owned = 0;
  const session = await auth();
  if (session?.user) {
    const progress = await trpc.userCard.progressBySet();
    const found = progress.find((p) => p.id === set.id);
    if (found) owned = found.ownedCards;
  }
  const pct = set.totalCards
    ? Math.min(100, Math.round((owned / set.totalCards) * 100))
    : 0;

  const addedCount = Number(added ?? 0);

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-6">
      {booster === "done" && addedCount > 0 && (
        <div className="rounded-card border border-[color-mix(in_srgb,var(--green)_45%,transparent)] bg-green-soft p-4 text-center">
          <p className="font-display text-lg font-bold text-green">
            🎉 {addedCount} carta{addedCount > 1 ? "s" : ""} adicionada
            {addedCount > 1 ? "s" : ""} à sua coleção!
          </p>
        </div>
      )}
      {/* Header com banner glow */}
      <Card className="rounded-panel overflow-hidden">
        <div
          className="relative flex flex-col items-center gap-6 p-6 md:flex-row md:p-8"
          style={{
            background: `radial-gradient(130% 150% at 0% 0%, color-mix(in srgb, ${accent} 32%, #15110E), #100D0B 78%)`,
          }}
        >
          <div className="flex h-[120px] w-full max-w-[260px] items-center justify-center">
            {set.logoUrl ? (
              <Image
                src={set.logoUrl}
                alt={set.name}
                width={260}
                height={120}
                className="max-h-[100px] w-auto object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,.5)]"
                unoptimized
              />
            ) : (
              <Pokeball
                size={56}
                className="opacity-90 [border-color:rgba(255,255,255,.85)]"
              />
            )}
          </div>
          <div className="flex-1 text-white">
            <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/60">
              {set.code} • {LANGUAGE_LABELS[set.language] ?? set.language}
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-[-0.025em] md:text-4xl">
              {set.name}
            </h1>
            <p className="mt-2 text-sm text-white/70">
              {set.totalCards} cartas •{" "}
              {new Date(set.releaseDate).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </p>
            {session?.user && set.totalCards > 0 && (
              <div className="mt-4 flex items-center gap-4">
                <ProgressRing pct={pct} size={48} />
                <div>
                  <div className="font-mono text-xs uppercase tracking-wide text-white/60">
                    Seu progresso
                  </div>
                  <div className="font-display text-xl font-bold">
                    {owned}/{set.totalCards}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CTAs */}
          <div className="flex flex-col gap-2">
            {session?.user && (
              <Link
                href={`/colecoes/${set.code}?booster=1`}
                className="inline-flex items-center gap-2 rounded-[11px] bg-red px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_color-mix(in_srgb,var(--red)_45%,transparent)] hover:bg-red-deep"
              >
                <Pokeball size={16} />
                Ativar Modo Booster
              </Link>
            )}
            <Link
              href="/colecoes"
              className="text-center text-xs text-white/60 hover:text-white"
            >
              ← Voltar
            </Link>
          </div>
        </div>
      </Card>

      {/* Outras versões */}
      {set.regionalVersions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-faint">Outras versões:</span>
          {set.regionalVersions.map((v) => (
            <Link
              key={v.id}
              href={`/colecoes/${v.code}`}
              className="rounded-full border border-line-strong bg-surface px-3 py-1 text-xs transition-colors hover:border-ink"
            >
              {LANGUAGE_LABELS[v.language] ?? v.language} — {v.name}
            </Link>
          ))}
        </div>
      )}

      {/* Grid das cartas com heart pra wishlist */}
      <CardsGrid cards={cards} setCode={set.code} isAuthed={!!session?.user} />
    </div>
  );
}
