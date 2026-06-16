"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { api } from "~/trpc/react";

export type GridCard = {
  id: string;
  number: string;
  name: string;
  rarity: string | null;
  imageSmall: string | null;
  variants: { id: string; treatment: string }[];
  set?: { code: string };
};

type Props = {
  cards: GridCard[];
  /** Code do set quando todas as cartas pertencem a um set único. */
  setCode?: string;
  isAuthed: boolean;
};

/**
 * Grid de cartas com overlay de coração pra toggle wishlist.
 * Faz UMA chamada `wishlist.isInWishlist` com todos os variant ids.
 */
export function CardsGrid({ cards, setCode, isAuthed }: Props) {
  const variantIds = useMemo(
    () =>
      cards
        .map((c) => c.variants[0]?.id)
        .filter((v): v is string => Boolean(v)),
    [cards],
  );

  const utils = api.useUtils();
  const wishStatus = api.wishlist.isInWishlist.useQuery(
    { cardVariantIds: variantIds },
    { enabled: isAuthed && variantIds.length > 0, staleTime: 30_000 },
  );

  const addWish = api.wishlist.add.useMutation({
    onMutate: async ({ cardVariantId }) => {
      await utils.wishlist.isInWishlist.cancel();
      const prev = utils.wishlist.isInWishlist.getData({
        cardVariantIds: variantIds,
      });
      utils.wishlist.isInWishlist.setData(
        { cardVariantIds: variantIds },
        (old) => ({ ...(old ?? {}), [cardVariantId]: "med" }),
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        utils.wishlist.isInWishlist.setData(
          { cardVariantIds: variantIds },
          ctx.prev,
        );
      }
    },
    onSettled: () => utils.wishlist.isInWishlist.invalidate(),
  });

  const removeWish = api.wishlist.remove.useMutation({
    onMutate: async ({ cardVariantId }) => {
      await utils.wishlist.isInWishlist.cancel();
      const prev = utils.wishlist.isInWishlist.getData({
        cardVariantIds: variantIds,
      });
      utils.wishlist.isInWishlist.setData(
        { cardVariantIds: variantIds },
        (old) => {
          const next = { ...(old ?? {}) };
          delete next[cardVariantId];
          return next;
        },
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        utils.wishlist.isInWishlist.setData(
          { cardVariantIds: variantIds },
          ctx.prev,
        );
      }
    },
    onSettled: () => utils.wishlist.isInWishlist.invalidate(),
  });

  function toggleHeart(card: GridCard, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthed) {
      window.location.href = "/sign-in";
      return;
    }
    const variantId = card.variants[0]?.id;
    if (!variantId) return;
    const inWish = !!wishStatus.data?.[variantId];
    if (inWish) {
      removeWish.mutate({ cardVariantId: variantId });
    } else {
      addWish.mutate({ cardVariantId: variantId, priority: "med" });
    }
  }

  return (
    <ul className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-6">
      {cards.map((c) => {
        const linkSet = setCode ?? c.set?.code ?? "";
        const variantId = c.variants[0]?.id;
        const inWish = variantId ? !!wishStatus.data?.[variantId] : false;
        return (
          <li key={c.id}>
            <Link
              href={`/cards/${linkSet}/${c.number}`}
              className="group relative block overflow-hidden rounded-card border border-line bg-surface transition-all hover:-translate-y-[2px] hover:border-line-strong hover:shadow-[0_8px_20px_var(--shadow)]"
              title={`${c.name} (#${c.number})`}
            >
              <div className="aspect-[5/7] bg-surface-2">
                {c.imageSmall ? (
                  <Image
                    src={c.imageSmall}
                    alt={c.name}
                    width={245}
                    height={343}
                    className="h-full w-full object-cover transition-transform group-hover:scale-[1.04]"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-ink-faint">
                    ?
                  </div>
                )}
              </div>

              {variantId && (
                <button
                  type="button"
                  onClick={(e) => toggleHeart(c, e)}
                  title={inWish ? "Remover da wishlist" : "Adicionar à wishlist"}
                  aria-label={
                    inWish ? "Remover da wishlist" : "Adicionar à wishlist"
                  }
                  className={[
                    "absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none transition-all",
                    inWish
                      ? "bg-red text-white shadow-[0_2px_8px_color-mix(in_srgb,var(--red)_45%,transparent)] scale-100"
                      : "bg-black/35 text-white/90 opacity-0 backdrop-blur-sm hover:bg-red hover:opacity-100 group-hover:opacity-100",
                  ].join(" ")}
                >
                  <span className="-mt-px">{inWish ? "♥" : "♡"}</span>
                </button>
              )}

              <div className="p-2 text-xs">
                <p className="truncate font-semibold">{c.name}</p>
                <p className="font-mono text-[10px] text-ink-faint">
                  #{c.number} • {c.rarity ?? "?"}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
