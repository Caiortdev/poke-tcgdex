"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Chip } from "~/components/ui";

type Pokemon = {
  id: number;
  name: string;
  sprite: string;
};

const GENS: { label: string; from: number; to: number }[] = [
  { label: "Todas", from: 1, to: 1025 },
  { label: "Gen 1 (Kanto)", from: 1, to: 151 },
  { label: "Gen 2 (Johto)", from: 152, to: 251 },
  { label: "Gen 3 (Hoenn)", from: 252, to: 386 },
  { label: "Gen 4 (Sinnoh)", from: 387, to: 493 },
  { label: "Gen 5 (Unova)", from: 494, to: 649 },
  { label: "Gen 6 (Kalos)", from: 650, to: 721 },
  { label: "Gen 7 (Alola)", from: 722, to: 809 },
  { label: "Gen 8 (Galar)", from: 810, to: 905 },
  { label: "Gen 9 (Paldea)", from: 906, to: 1025 },
];

export function PokedexGrid({ pokemon }: { pokemon: Pokemon[] }) {
  const [query, setQuery] = useState("");
  const [genIdx, setGenIdx] = useState(0);

  const filtered = useMemo(() => {
    const gen = GENS[genIdx]!;
    const q = query.trim().toLowerCase();
    return pokemon.filter((p) => {
      if (p.id < gen.from || p.id > gen.to) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) || String(p.id).includes(q)
      );
    });
  }, [pokemon, genIdx, query]);

  return (
    <>
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-[10px]">
        {GENS.slice(0, 5).map((g, i) => (
          <Chip key={g.label} active={genIdx === i} onClick={() => setGenIdx(i)}>
            {g.label}
          </Chip>
        ))}
        <span className="text-xs text-ink-faint">|</span>
        {GENS.slice(5).map((g, i) => (
          <Chip
            key={g.label}
            active={genIdx === i + 5}
            onClick={() => setGenIdx(i + 5)}
          >
            {g.label}
          </Chip>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <input
          type="search"
          placeholder="Buscar Pokémon por nome ou #..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-[42px] w-full max-w-md rounded-[11px] border border-line-strong bg-surface px-4 text-sm focus:border-red focus:outline-none focus:ring-4 focus:ring-red-soft"
        />
        <span className="font-mono text-[11px] text-ink-faint">
          {filtered.length} Pokémon
        </span>
      </div>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
        {filtered.map((p) => (
          <li key={p.id}>
            <Link
              href={`/pokedex/${p.name}`}
              className="group flex flex-col items-center gap-1 rounded-card border border-line bg-surface p-3 transition-all hover:-translate-y-[2px] hover:border-red hover:shadow-[0_8px_20px_var(--shadow)]"
            >
              <div className="flex h-[88px] w-[88px] items-center justify-center">
                <Image
                  src={p.sprite}
                  alt={p.name}
                  width={96}
                  height={96}
                  className="h-[96px] w-[96px] object-contain transition-transform group-hover:scale-110"
                  unoptimized
                />
              </div>
              <span className="font-mono text-[10px] text-ink-faint">
                #{String(p.id).padStart(4, "0")}
              </span>
              <span className="text-center text-sm font-semibold capitalize tracking-[-0.01em]">
                {p.name.replace(/-/g, " ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
