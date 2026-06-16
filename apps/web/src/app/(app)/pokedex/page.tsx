import { PokedexGrid } from "~/components/pokedex-grid";
import { fetchPokemonList } from "~/lib/pokeapi";

export const metadata = { title: "Pokédex" };
export const revalidate = 86400;

export default async function PokedexPage() {
  // 1025 Pokémon — Next cacheia 7 dias na pokeapi helper
  const list = await fetchPokemonList({ limit: 1025 });

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-5">
      <PokedexGrid pokemon={list} />
    </div>
  );
}
