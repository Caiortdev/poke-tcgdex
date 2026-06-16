"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

const TREATMENT_LABELS: Record<string, string> = {
  normal: "Normal",
  reverse_holo: "Reverse Holo",
  holo: "Holo",
  full_art: "Full Art",
  alt_art: "Alt Art",
  special_illustration: "Special Illustration",
  gold: "Gold",
  jumbo: "Jumbo",
  stamped: "Stamped",
};

type Variant = {
  id: string;
  treatment: string;
  isFirstEdition: boolean;
};

export function CardActions({
  variants,
  isAuthed,
}: {
  variants: Variant[];
  isAuthed: boolean;
}) {
  const [selected, setSelected] = useState(variants[0]?.id ?? "");
  const utils = api.useUtils();

  const variantIds = variants.map((v) => v.id);
  const counts = api.userCard.countByVariants.useQuery(
    { cardVariantIds: variantIds },
    { enabled: isAuthed && variantIds.length > 0 },
  );
  const wishes = api.wishlist.isInWishlist.useQuery(
    { cardVariantIds: variantIds },
    { enabled: isAuthed && variantIds.length > 0 },
  );

  const add = api.userCard.add.useMutation({
    onSuccess: () => utils.userCard.countByVariants.invalidate(),
  });
  const removeAll = api.userCard.removeAllForVariant.useMutation({
    onSuccess: () => utils.userCard.countByVariants.invalidate(),
  });
  const addWish = api.wishlist.add.useMutation({
    onSuccess: () => utils.wishlist.isInWishlist.invalidate(),
  });
  const removeWish = api.wishlist.remove.useMutation({
    onSuccess: () => utils.wishlist.isInWishlist.invalidate(),
  });

  if (!isAuthed) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm dark:border-neutral-800 dark:bg-neutral-900">
        <a href="/sign-in" className="font-medium text-blue-600 hover:underline">
          Entre
        </a>{" "}
        pra adicionar à coleção ou wishlist.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium">Variante</div>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => {
          const isActive = v.id === selected;
          const count = counts.data?.[v.id] ?? 0;
          return (
            <button
              key={v.id}
              onClick={() => setSelected(v.id)}
              className={[
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors",
                isActive
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                  : "border-neutral-300 hover:border-neutral-500 dark:border-neutral-700",
              ].join(" ")}
            >
              <span>
                {TREATMENT_LABELS[v.treatment] ?? v.treatment}
                {v.isFirstEdition && " (1st)"}
              </span>
              {count > 0 && (
                <span
                  className={[
                    "rounded-full px-1.5 text-[10px] font-bold",
                    isActive
                      ? "bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white"
                      : "bg-emerald-500 text-white",
                  ].join(" ")}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              disabled={add.isPending}
              onClick={() => add.mutate({ cardVariantId: selected })}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {add.isPending ? "Adicionando..." : "+ Coleção"}
            </button>
            <button
              disabled={
                removeAll.isPending || (counts.data?.[selected] ?? 0) === 0
              }
              onClick={() => removeAll.mutate({ cardVariantId: selected })}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
            >
              − Remover todas
            </button>

            {wishes.data?.[selected] ? (
              <button
                disabled={removeWish.isPending}
                onClick={() => removeWish.mutate({ cardVariantId: selected })}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                ♥ Na wishlist (remover)
              </button>
            ) : (
              <button
                disabled={addWish.isPending}
                onClick={() =>
                  addWish.mutate({
                    cardVariantId: selected,
                    priority: "med",
                  })
                }
                className="rounded-lg border border-rose-500 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950"
              >
                + Wishlist
              </button>
            )}
          </div>
          {(counts.data?.[selected] ?? 0) > 0 && (
            <p className="text-sm text-emerald-700 dark:text-emerald-400">
              Você tem {counts.data?.[selected]}× dessa variante.
            </p>
          )}
        </>
      )}
    </div>
  );
}
