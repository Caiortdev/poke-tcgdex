/**
 * Cliente mínimo da PokéAPI (pokeapi.co) — usado pra montar a Pokédex.
 * Cache forte via Next.js fetch (revalidate semanal — Pokémon list é estável).
 */

export type PokeapiListItem = {
  id: number;
  name: string;
  sprite: string;
  spriteOfficial: string;
};

const SPRITE = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
const SPRITE_OFFICIAL = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const REVALIDATE = 60 * 60 * 24 * 7; // 7 dias

/** Extrai o id da URL da PokéAPI (formato `.../pokemon/<id>/`). */
function idFromUrl(url: string): number {
  const m = url.match(/\/pokemon\/(\d+)\//);
  return m ? Number(m[1]) : 0;
}

/**
 * Retorna lista de Pokémon (mínimo: id + nome + sprite).
 * Default = 1025 (até Scarlet/Violet).
 */
export async function fetchPokemonList(
  opts: { limit?: number; offset?: number } = {},
): Promise<PokeapiListItem[]> {
  const limit = opts.limit ?? 1025;
  const offset = opts.offset ?? 0;
  const res = await fetch(
    `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`,
    { next: { revalidate: REVALIDATE } },
  );
  if (!res.ok) throw new Error(`pokeapi list ${res.status}`);
  const json = (await res.json()) as {
    results: { name: string; url: string }[];
  };
  return json.results.map((r) => {
    const id = idFromUrl(r.url);
    return {
      id,
      name: r.name,
      sprite: SPRITE(id),
      spriteOfficial: SPRITE_OFFICIAL(id),
    };
  });
}

export type PokemonDetail = {
  id: number;
  name: string;
  sprite: string;
  spriteOfficial: string;
  types: string[];
  height: number;
  weight: number;
  abilities: string[];
};

export async function fetchPokemon(
  nameOrId: string | number,
): Promise<PokemonDetail | null> {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${nameOrId}`, {
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    id: number;
    name: string;
    height: number;
    weight: number;
    types: { type: { name: string } }[];
    abilities: { ability: { name: string } }[];
  };
  return {
    id: json.id,
    name: json.name,
    sprite: SPRITE(json.id),
    spriteOfficial: SPRITE_OFFICIAL(json.id),
    types: json.types.map((t) => t.type.name),
    height: json.height,
    weight: json.weight,
    abilities: json.abilities.map((a) => a.ability.name),
  };
}

export const TYPE_COLOR: Record<string, string> = {
  fire: "var(--type-fire)",
  water: "var(--type-water)",
  grass: "var(--type-grass)",
  electric: "var(--type-electric)",
  psychic: "var(--type-psychic)",
  normal: "var(--type-normal)",
  fighting: "var(--type-fire)",
  flying: "var(--type-water)",
  poison: "var(--type-psychic)",
  ground: "var(--type-electric)",
  rock: "var(--type-normal)",
  bug: "var(--type-grass)",
  ghost: "var(--type-dark)",
  steel: "var(--type-normal)",
  ice: "var(--type-water)",
  dragon: "var(--type-dragon)",
  dark: "var(--type-dark)",
  fairy: "var(--type-psychic)",
};
