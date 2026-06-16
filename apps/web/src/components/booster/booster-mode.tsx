"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "~/trpc/react";
import {
  useBoosterStore,
  type BoosterTreatment,
} from "~/lib/stores/booster-store";

type CardItem = {
  id: string;
  number: string;
  name: string;
  rarity: string | null;
  imageSmall: string | null;
  variants: { id: string; treatment: string; isFirstEdition: boolean }[];
};

type Props = {
  set: {
    code: string;
    name: string;
    language: string;
    totalCards: number;
  };
  cards: CardItem[];
};

const TREATMENTS: { value: BoosterTreatment; label: string; emoji: string }[] = [
  { value: "normal", label: "Normal", emoji: "⚪" },
  { value: "reverse_holo", label: "Reverse", emoji: "✨" },
  { value: "holo", label: "Holo", emoji: "💫" },
];

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

export function BoosterMode({ set, cards }: Props) {
  const router = useRouter();
  const start = useBoosterStore((s) => s.start);
  const treatment = useBoosterStore((s) => s.treatment);
  const setTreatment = useBoosterStore((s) => s.setTreatment);
  const pulls = useBoosterStore((s) => s.pulls);
  const increment = useBoosterStore((s) => s.increment);
  const decrement = useBoosterStore((s) => s.decrement);
  const clear = useBoosterStore((s) => s.clear);

  const [query, setQuery] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    start(set.code);
    // garante inicialização ao montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set.code]);

  const bulkAdd = api.userCard.bulkAdd.useMutation({
    onSuccess: ({ added }) => {
      clear();
      router.push(`/colecoes/${set.code}?booster=done&added=${added}`);
    },
  });

  const totalCards = useMemo(
    () => Object.values(pulls).reduce((a, b) => a + b, 0),
    [pulls],
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return cards;
    const q = query.toLowerCase();
    return cards.filter(
      (c) => c.name.toLowerCase().includes(q) || c.number.includes(q),
    );
  }, [cards, query]);

  function handleTap(card: CardItem) {
    // procura variante que bate com o treatment ativo; fallback pra primeira (normal/whatever existe)
    const variant =
      card.variants.find((v) => v.treatment === treatment) ?? card.variants[0];
    if (!variant) return;

    increment(card.id, treatment);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.(8);
    }
  }

  function handleLongDecrement(card: CardItem, e: React.MouseEvent) {
    e.preventDefault();
    decrement(card.id, treatment);
  }

  function handleConfirm() {
    setConfirming(true);
    const entries: { cardVariantId: string; quantity: number }[] = [];

    for (const [key, qty] of Object.entries(pulls)) {
      const [cardId, t] = key.split("|") as [string, BoosterTreatment];
      const card = cards.find((c) => c.id === cardId);
      if (!card) continue;
      const variant =
        card.variants.find((v) => v.treatment === t) ?? card.variants[0];
      if (!variant) continue;
      entries.push({ cardVariantId: variant.id, quantity: qty });
    }

    if (entries.length === 0) {
      setConfirming(false);
      return;
    }
    bulkAdd.mutate({ entries });
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header sticky */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
        <div className="mx-auto max-w-6xl px-4 py-3 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Link
                  href={`/colecoes/${set.code}`}
                  className="text-sm text-ink-faint hover:text-ink"
                >
                  ← Sair do Modo Booster
                </Link>
              </div>
              <h1 className="mt-1 truncate text-lg font-bold">
                📦 {set.name}{" "}
                <span className="text-sm font-normal text-neutral-500">
                  {LANGUAGE_LABELS[set.language] ?? set.language}
                </span>
              </h1>
            </div>
            {totalCards > 0 && (
              <button
                onClick={clear}
                className="text-xs text-neutral-500 hover:text-rose-600"
              >
                Limpar rascunho
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex gap-1.5 rounded-full border border-neutral-200 p-1 dark:border-neutral-800">
              {TREATMENTS.map((t) => {
                const active = treatment === t.value;
                return (
                  <button
                    key={t.value}
                    onClick={() => setTreatment(t.value)}
                    className={[
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "bg-emerald-600 text-white"
                        : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900",
                    ].join(" ")}
                  >
                    <span className="mr-1">{t.emoji}</span>
                    {t.label}
                  </button>
                );
              })}
            </div>

            <input
              type="search"
              placeholder="🔍 buscar carta..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm focus:border-neutral-500 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900"
            />
          </div>
        </div>
      </header>

      {/* Grid */}
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <p className="mb-3 text-xs text-neutral-500">
          Tap = +1 <strong>{TREATMENTS.find((t) => t.value === treatment)?.label}</strong>.
          Botão direito / segurar = remover 1.
        </p>
        <ul className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-6">
          {filtered.map((card) => {
            const count = pulls[`${card.id}|${treatment}`] ?? 0;
            const hasOtherTreatments = Object.entries(pulls)
              .filter(([k]) => k.startsWith(`${card.id}|`))
              .filter(([k]) => !k.endsWith(`|${treatment}`));

            return (
              <li key={card.id}>
                <button
                  onClick={() => handleTap(card)}
                  onContextMenu={(e) => handleLongDecrement(card, e)}
                  className={[
                    "group relative block w-full overflow-hidden rounded-lg border-2 bg-white text-left transition-all dark:bg-neutral-950",
                    count > 0
                      ? "border-emerald-500 shadow-lg shadow-emerald-500/20"
                      : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600",
                  ].join(" ")}
                  title={`${card.name} (#${card.number}) — ${card.rarity ?? "?"}`}
                >
                  <div className="aspect-[5/7] bg-neutral-100 dark:bg-neutral-900">
                    {card.imageSmall ? (
                      <Image
                        src={card.imageSmall}
                        alt={card.name}
                        width={245}
                        height={343}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-neutral-400">
                        ?
                      </div>
                    )}
                  </div>

                  {count > 0 && (
                    <div className="absolute right-1.5 top-1.5 flex h-7 min-w-[1.75rem] items-center justify-center rounded-full bg-emerald-600 px-2 text-sm font-bold text-white shadow-md">
                      {count}
                    </div>
                  )}

                  {hasOtherTreatments.length > 0 && (
                    <div className="absolute left-1.5 top-1.5 flex gap-0.5">
                      {hasOtherTreatments.slice(0, 3).map(([k, q]) => {
                        const t = k.split("|")[1] as BoosterTreatment;
                        const tInfo = TREATMENTS.find((x) => x.value === t);
                        return (
                          <span
                            key={k}
                            className="rounded-full bg-neutral-900/90 px-1.5 py-0.5 text-[10px] font-medium text-white"
                            title={`${tInfo?.label}: ${q}`}
                          >
                            {tInfo?.emoji}
                            {q}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="p-1.5 text-xs">
                    <p className="truncate font-medium">{card.name}</p>
                    <p className="text-[10px] text-neutral-500">
                      #{card.number} • {card.rarity ?? "?"}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Floating confirm bar */}
      {totalCards > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 p-4 backdrop-blur md:bottom-0 dark:border-neutral-800 dark:bg-neutral-950/95">
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <div className="flex-1 text-sm">
              <strong className="text-emerald-700 dark:text-emerald-400">
                {totalCards}
              </strong>{" "}
              carta{totalCards > 1 ? "s" : ""} no rascunho
            </div>
            <button
              onClick={handleConfirm}
              disabled={confirming || bulkAdd.isPending}
              className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700 disabled:opacity-50"
            >
              {bulkAdd.isPending ? "Adicionando..." : "✓ Confirmar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
