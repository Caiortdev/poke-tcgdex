import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardsGrid } from "~/components/cards-grid";
import { Card } from "~/components/ui";
import { fetchPokemon, TYPE_COLOR } from "~/lib/pokeapi";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

type Props = { params: Promise<{ name: string }> };

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸", PT: "🇧🇷", JA: "🇯🇵", ES: "🇪🇸", FR: "🇫🇷",
  DE: "🇩🇪", IT: "🇮🇹", KO: "🇰🇷", ZH: "🇨🇳",
};

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  const p = await fetchPokemon(name);
  return {
    title: p ? `${capitalize(p.name)} — Pokédex` : "Pokémon não encontrado",
  };
}

function capitalize(s: string) {
  return s
    .split("-")
    .map((w) => w[0]?.toUpperCase() + w.slice(1))
    .join(" ");
}

export default async function PokemonDetailPage({ params }: Props) {
  const { name } = await params;
  const pokemon = await fetchPokemon(name);
  if (!pokemon) notFound();

  const trpc = await api();
  const [cards, session] = await Promise.all([
    trpc.pokemon.cardsByName({ name: pokemon.name, limit: 60 }),
    auth(),
  ]);

  const primaryType = pokemon.types[0] ?? "normal";
  const accent = TYPE_COLOR[primaryType] ?? "var(--type-normal)";

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-6">
      {/* Header */}
      <Link
        href="/pokedex"
        className="inline-flex w-fit items-center gap-2 text-sm text-ink-faint hover:text-ink"
      >
        ← Voltar para Pokédex
      </Link>

      <Card className="rounded-panel overflow-hidden">
        <div
          className="relative flex flex-col items-center gap-6 p-8 md:flex-row md:p-10"
          style={{
            background: `radial-gradient(120% 100% at 100% 0%, color-mix(in srgb, ${accent} 22%, var(--surface)), var(--surface))`,
          }}
        >
          <div className="flex h-[180px] w-[180px] items-center justify-center md:h-[220px] md:w-[220px]">
            <Image
              src={pokemon.spriteOfficial}
              alt={pokemon.name}
              width={240}
              height={240}
              className="h-full w-auto object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,.2)]"
              unoptimized
              priority
            />
          </div>
          <div className="flex-1">
            <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-ink-faint">
              #{String(pokemon.id).padStart(4, "0")}
            </div>
            <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.03em] capitalize md:text-5xl">
              {capitalize(pokemon.name)}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              {pokemon.types.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide text-white"
                  style={{ background: TYPE_COLOR[t] ?? "var(--type-normal)" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
                  {t}
                </span>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm md:grid-cols-3">
              <Stat label="Altura" value={`${pokemon.height / 10} m`} />
              <Stat
                label="Peso"
                value={`${(pokemon.weight / 10).toFixed(1)} kg`}
              />
              <Stat
                label="Habilidades"
                value={pokemon.abilities.slice(0, 2).map(capitalize).join(", ")}
              />
            </dl>
          </div>
        </div>
      </Card>

      {/* Cartas desse Pokémon */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em]">
              Cartas de {capitalize(pokemon.name)}
            </h2>
            <p className="mt-0.5 text-[13px] text-ink-faint">
              {cards.length}{" "}
              {cards.length === 1 ? "carta encontrada" : "cartas encontradas"} no
              catálogo
            </p>
          </div>
        </div>

        {cards.length === 0 ? (
          <Card className="rounded-panel border-dashed p-12 text-center">
            <p className="text-4xl">🔍</p>
            <p className="mt-4 font-display text-lg font-bold">
              Nenhuma carta sincronizada ainda
            </p>
            <p className="mt-2 text-sm text-ink-faint">
              Sincronize mais expansões pra ver as cartas de{" "}
              {capitalize(pokemon.name)}.
            </p>
          </Card>
        ) : (
          <CardsGrid cards={cards} isAuthed={!!session?.user} />
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">
        {label}
      </dt>
      <dd className="mt-0.5 font-mono text-sm font-semibold capitalize">
        {value}
      </dd>
    </div>
  );
}
