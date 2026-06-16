"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useThemeStore } from "~/lib/stores/theme-store";
import { api } from "~/trpc/react";

const TITLES: Record<string, [string, string]> = {
  "/dashboard": ["Dashboard", "Visão geral da sua coleção"],
  "/colecoes": ["Coleções", "Sets oficiais e sua completude"],
  "/pokedex": ["Pokédex", "Todos os Pokémon e suas cartas"],
  "/minha-colecao": ["Minha Coleção", "Suas pastas e binders personalizados"],
  "/wishlist": ["Wishlist", "Cartas que você está caçando"],
  "/settings": ["Settings", "Preferências e perfil"],
  "/onboarding": ["Bem-vindo", "Vamos calibrar tua experiência"],
};

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

export function Topbar() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggle);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focusIdx, setFocusIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const debounced = useDebounced(query.trim(), 250);
  const enabled = debounced.length >= 2 && searchOpen;
  const search = api.card.search.useQuery(
    { query: debounced, limit: 8 },
    { enabled, staleTime: 30_000 },
  );

  // Atalho ⌘K / Ctrl+K abre busca
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => {
          (containerRef.current?.querySelector("input") as HTMLInputElement)?.focus();
        }, 10);
      }
      if (e.key === "Escape") setSearchOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const [title, sub] = TITLES[pathname] ?? ["", ""];
  const items = search.data ?? [];

  function go(card: { set: { code: string }; number: string }) {
    setSearchOpen(false);
    setQuery("");
    router.push(`/cards/${card.set.code}/${card.number}`);
  }

  return (
    <header className="sticky top-0 z-40 flex items-center gap-[18px] border-b border-line bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] px-[clamp(20px,3.5vw,40px)] py-4 backdrop-blur-md">
      <div className="flex flex-col leading-tight">
        <h1 className="font-display text-2xl font-bold tracking-[-0.03em]">
          {title}
        </h1>
        <span className="mt-0.5 text-[13px] text-ink-faint">{sub}</span>
      </div>

      <div ref={containerRef} className="relative ml-auto flex items-center gap-[10px]">
        <div className="relative">
          {!searchOpen ? (
            <button
              onClick={() => {
                setSearchOpen(true);
                setTimeout(() => {
                  (
                    containerRef.current?.querySelector("input") as HTMLInputElement
                  )?.focus();
                }, 10);
              }}
              className="flex h-10 w-60 items-center gap-[9px] rounded-[11px] border border-line-strong bg-surface-2 px-[13px] text-left transition-colors hover:border-ink"
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border-[1.5px] border-ink-faint"
                style={{
                  background:
                    "linear-gradient(var(--ink-faint) 0 50%, transparent 50% 100%)",
                }}
              />
              <span className="text-[13.5px] text-ink-faint">
                Buscar carta, set, nº…
              </span>
              <span className="ml-auto rounded-[5px] border border-line px-[5px] py-0.5 font-mono text-[10px] text-ink-faint">
                ⌘K
              </span>
            </button>
          ) : (
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusIdx(-1);
              }}
              onKeyDown={(e) => {
                if (items.length === 0) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setFocusIdx((i) => Math.min(i + 1, items.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setFocusIdx((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  const t = items[focusIdx >= 0 ? focusIdx : 0];
                  if (t) go(t);
                }
              }}
              placeholder="Charizard, Pikachu, #25/197..."
              className="h-10 w-60 rounded-[11px] border-2 border-red bg-surface px-[13px] text-[13.5px] shadow-[0_0_0_4px_var(--red-soft)] focus:outline-none"
            />
          )}

          {searchOpen && enabled && (
            <div className="absolute right-0 top-12 z-50 w-[360px] max-w-[80vw] overflow-hidden rounded-card border border-line bg-surface shadow-[0_20px_50px_var(--shadow-strong)]">
              {search.isLoading && (
                <div className="p-4 text-center text-sm text-ink-faint">
                  Buscando…
                </div>
              )}
              {!search.isLoading && items.length === 0 && (
                <div className="p-4 text-center text-sm text-ink-faint">
                  Nada encontrado.
                </div>
              )}
              {items.length > 0 && (
                <ul>
                  {items.map((c, idx) => (
                    <li key={c.id}>
                      <button
                        onMouseEnter={() => setFocusIdx(idx)}
                        onClick={() => go(c)}
                        className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors ${
                          idx === focusIdx
                            ? "bg-surface-2"
                            : "hover:bg-surface-2"
                        }`}
                      >
                        <div className="h-14 w-10 flex-shrink-0 overflow-hidden rounded bg-surface-2">
                          {c.imageSmall ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={c.imageSmall}
                              alt={c.name}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13.5px] font-semibold">
                            {c.name}
                          </div>
                          <div className="truncate font-mono text-[10.5px] text-ink-faint">
                            {c.set.name} • #{c.number}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          onClick={toggleTheme}
          title={`Alternar tema (atualmente ${theme})`}
          className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-line-strong bg-surface hover:border-ink hover:bg-surface-2"
        >
          <span className="h-[15px] w-[15px] rounded-full bg-ink" />
        </button>

        <Link
          href="/colecoes"
          className="flex h-10 items-center gap-2 whitespace-nowrap rounded-[11px] bg-red px-4 text-[13.5px] font-bold text-white shadow-[0_2px_8px_color-mix(in_srgb,var(--red)_32%,transparent)] hover:bg-red-deep"
        >
          <span className="text-[15px]">+</span> Modo booster
        </Link>
      </div>
    </header>
  );
}
