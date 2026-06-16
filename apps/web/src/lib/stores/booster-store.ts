"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BoosterTreatment =
  | "normal"
  | "reverse_holo"
  | "holo"
  | "full_art"
  | "alt_art"
  | "special_illustration"
  | "gold"
  | "stamped"
  | "jumbo";

/**
 * Cada pull é (cardId × treatment) → quantity.
 * Resolvemos o cardVariantId final no momento do confirm (lá temos a lista de variants
 * de cada card vinda do server).
 */
export type PullKey = `${string}|${BoosterTreatment}`;

type State = {
  setCode: string | null;
  treatment: BoosterTreatment;
  /** Map<"cardId|treatment", quantity> */
  pulls: Record<PullKey, number>;
};

type Actions = {
  start: (setCode: string) => void;
  setTreatment: (t: BoosterTreatment) => void;
  increment: (cardId: string, treatment?: BoosterTreatment) => void;
  decrement: (cardId: string, treatment?: BoosterTreatment) => void;
  clear: () => void;
  totalCards: () => number;
  countFor: (cardId: string, treatment?: BoosterTreatment) => number;
};

export const useBoosterStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      setCode: null,
      treatment: "normal",
      pulls: {},

      start: (setCode) =>
        set((s) => ({
          setCode,
          treatment: "normal",
          // se mudou de set, limpa rascunho antigo
          pulls: s.setCode === setCode ? s.pulls : {},
        })),

      setTreatment: (t) => set({ treatment: t }),

      increment: (cardId, treatment) =>
        set((s) => {
          const t = treatment ?? s.treatment;
          const key = `${cardId}|${t}` as PullKey;
          return { pulls: { ...s.pulls, [key]: (s.pulls[key] ?? 0) + 1 } };
        }),

      decrement: (cardId, treatment) =>
        set((s) => {
          const t = treatment ?? s.treatment;
          const key = `${cardId}|${t}` as PullKey;
          const next = (s.pulls[key] ?? 0) - 1;
          const pulls = { ...s.pulls };
          if (next <= 0) delete pulls[key];
          else pulls[key] = next;
          return { pulls };
        }),

      clear: () => set({ pulls: {} }),

      totalCards: () =>
        Object.values(get().pulls).reduce((a, b) => a + b, 0),

      countFor: (cardId, treatment) => {
        const t = treatment ?? get().treatment;
        return get().pulls[`${cardId}|${t}` as PullKey] ?? 0;
      },
    }),
    {
      name: "poke-tcg.booster-draft",
      partialize: (s) => ({
        setCode: s.setCode,
        treatment: s.treatment,
        pulls: s.pulls,
      }),
    },
  ),
);
