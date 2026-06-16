"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";

type State = {
  theme: Theme;
};

type Actions = {
  setTheme: (t: Theme) => void;
  toggle: () => void;
  apply: () => void;
};

export const useThemeStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      theme: "light",
      setTheme: (t) => {
        set({ theme: t });
        get().apply();
      },
      toggle: () => {
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" }));
        get().apply();
      },
      apply: () => {
        if (typeof document === "undefined") return;
        document.documentElement.classList.toggle(
          "dark",
          get().theme === "dark",
        );
      },
    }),
    {
      name: "poke-tcg.theme",
      // armazena só a string "light" | "dark" — boot script lê direto de localStorage
      storage: {
        getItem: (key) => {
          if (typeof window === "undefined") return null;
          const raw = window.localStorage.getItem(key);
          return raw ? { state: { theme: raw }, version: 0 } : null;
        },
        setItem: (key, value) => {
          if (typeof window === "undefined") return;
          window.localStorage.setItem(key, value.state.theme);
        },
        removeItem: (key) => {
          if (typeof window === "undefined") return;
          window.localStorage.removeItem(key);
        },
      },
    },
  ),
);
