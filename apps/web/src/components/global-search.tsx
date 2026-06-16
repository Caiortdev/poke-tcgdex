"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "~/trpc/react";

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸", PT: "🇧🇷", JA: "🇯🇵", ES: "🇪🇸", FR: "🇫🇷",
  DE: "🇩🇪", IT: "🇮🇹", KO: "🇰🇷", ZH: "🇨🇳",
};

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const debounced = useDebounced(query.trim(), 250);
  const enabled = debounced.length >= 2;

  const results = api.card.search.useQuery(
    { query: debounced, limit: 10 },
    { enabled, staleTime: 30_000 },
  );

  // Fecha ao clicar fora
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  // ESC fecha
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items = results.data ?? [];

  function go(card: { set: { code: string }; number: string }) {
    setOpen(false);
    setQuery("");
    router.push(`/cards/${card.set.code}/${card.number}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusIndex((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = items[focusIndex >= 0 ? focusIndex : 0];
      if (target) go(target);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
          🔍
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setFocusIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Buscar carta..."
          className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-neutral-500 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900"
        />
      </div>

      {open && enabled && (
        <div className="absolute left-0 right-0 z-50 mt-2 max-h-[60vh] overflow-y-auto rounded-xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-neutral-950">
          {results.isLoading && (
            <div className="p-4 text-center text-sm text-neutral-500">
              Buscando…
            </div>
          )}

          {!results.isLoading && items.length === 0 && (
            <div className="p-4 text-center text-sm text-neutral-500">
              Nada encontrado pra <strong>{debounced}</strong>.
              <p className="mt-1 text-xs text-neutral-400">
                Tente sem acentos ou outro idioma.
              </p>
            </div>
          )}

          {items.length > 0 && (
            <ul>
              {items.map((c, idx) => {
                const isFocused = idx === focusIndex;
                return (
                  <li key={c.id}>
                    <button
                      onMouseEnter={() => setFocusIndex(idx)}
                      onClick={() => go(c)}
                      className={[
                        "flex w-full items-center gap-3 px-3 py-2 text-left text-sm",
                        isFocused
                          ? "bg-neutral-100 dark:bg-neutral-900"
                          : "hover:bg-neutral-50 dark:hover:bg-neutral-900/50",
                      ].join(" ")}
                    >
                      <div className="h-14 w-10 flex-shrink-0 overflow-hidden rounded bg-neutral-100 dark:bg-neutral-900">
                        {c.imageSmall ? (
                          <Image
                            src={c.imageSmall}
                            alt={c.name}
                            width={40}
                            height={56}
                            className="h-full w-full object-cover"
                            unoptimized
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{c.name}</p>
                        <p className="truncate text-xs text-neutral-500">
                          {c.set.name} • #{c.number}
                        </p>
                      </div>
                      <span className="text-base">
                        {LANGUAGE_LABELS[c.set.language] ?? c.set.language}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
