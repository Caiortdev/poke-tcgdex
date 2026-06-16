import { z } from "zod";

// =================================================================
// Enums compartilhados — espelham o schema Prisma
// =================================================================

export const Language = z.enum(["EN", "PT", "JA", "ES", "FR", "DE", "IT", "KO", "ZH"]);
export type Language = z.infer<typeof Language>;

export const Region = z.enum(["US", "EU", "JP", "BR", "KR", "CN", "INTL"]);
export type Region = z.infer<typeof Region>;

export const Currency = z.enum(["USD", "EUR", "BRL", "JPY"]);
export type Currency = z.infer<typeof Currency>;

export const Treatment = z.enum([
  "normal",
  "reverse_holo",
  "holo",
  "full_art",
  "alt_art",
  "special_illustration",
  "gold",
  "jumbo",
  "stamped",
]);
export type Treatment = z.infer<typeof Treatment>;

export const Condition = z.enum(["NM", "LP", "MP", "HP", "DMG"]);
export type Condition = z.infer<typeof Condition>;

export const PriceSource = z.enum([
  "tcgplayer",
  "cardmarket",
  "liga_pokemon",
  "card_universe",
  "cardrush",
  "yuyutei",
]);
export type PriceSource = z.infer<typeof PriceSource>;

export const Priority = z.enum(["low", "med", "high"]);
export type Priority = z.infer<typeof Priority>;

export const PlanTier = z.enum(["free", "premium"]);
export type PlanTier = z.infer<typeof PlanTier>;

// =================================================================
// Parser de número de carta (usado em adicionar-carta-avulsa)
// =================================================================

export type ParsedCardNumber = {
  number?: string;       // ex: "125"
  total?: string;        // ex: "197"
  setCode?: string;      // ex: "svi"
};

/**
 * Aceita formatos: "125", "125/197", "/197", "SVI 125".
 * Retorna pedaços normalizados pra usar em queries do catálogo.
 */
export function parseCardNumber(input: string): ParsedCardNumber {
  const trimmed = input.trim();
  if (!trimmed) return {};

  // "SVI 125" — set code + número
  const setNumberMatch = trimmed.match(/^([A-Za-z]{2,5})\s+(\d+)(?:\/(\d+))?$/);
  if (setNumberMatch) {
    const [, setCode, number, total] = setNumberMatch;
    return {
      setCode: setCode?.toLowerCase(),
      number,
      ...(total ? { total } : {}),
    };
  }

  // "/197" — só total
  const totalOnlyMatch = trimmed.match(/^\/(\d+)$/);
  if (totalOnlyMatch) {
    const [, total] = totalOnlyMatch;
    return { total };
  }

  // "125/197" ou "125/" ou "125"
  const numberMatch = trimmed.match(/^(\d+)(?:\/(\d+)?)?$/);
  if (numberMatch) {
    const [, number, total] = numberMatch;
    return {
      number,
      ...(total ? { total } : {}),
    };
  }

  return {};
}
