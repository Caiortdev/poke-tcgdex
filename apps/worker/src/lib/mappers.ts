import type { Language, Region, Supertype, Treatment } from "@poke-tcg/db";
import type { TcgdexCardFull, TcgdexLanguage } from "./tcgdex";

/** Mapeia código de idioma do TCGdex pro enum do Prisma. */
export function tcgdexLangToEnum(lang: TcgdexLanguage): Language {
  switch (lang) {
    case "en": return "EN";
    case "pt-br": return "PT";
    case "ja": return "JA";
    case "es": return "ES";
    case "fr": return "FR";
    case "de": return "DE";
    case "it": return "IT";
    case "ko": return "KO";
    case "zh-tw": return "ZH";
  }
}

/** Heurística simples: idioma → região canônica. */
export function languageToRegion(lang: Language): Region {
  switch (lang) {
    case "EN": return "US";
    case "PT": return "BR";
    case "JA": return "JP";
    case "KO": return "KR";
    case "ZH": return "CN";
    case "ES":
    case "FR":
    case "DE":
    case "IT":
      return "EU";
  }
}

/** category (TCGdex) → supertype (Prisma). */
export function categoryToSupertype(category?: string): Supertype {
  switch ((category ?? "").toLowerCase()) {
    case "trainer": return "Trainer";
    case "energy": return "Energy";
    case "pokemon":
    default:
      return "Pokemon";
  }
}

/**
 * Da estrutura `variants` do TCGdex, deriva uma lista de Treatments existentes.
 * (Uma carta pode ter várias variantes — cada `true` vira um CardVariant.)
 */
export function variantsToTreatments(
  variants: TcgdexCardFull["variants"],
): Array<{ treatment: Treatment; isFirstEdition: boolean }> {
  if (!variants) return [{ treatment: "normal", isFirstEdition: false }];

  const out: Array<{ treatment: Treatment; isFirstEdition: boolean }> = [];
  if (variants.normal) out.push({ treatment: "normal", isFirstEdition: false });
  if (variants.reverse) out.push({ treatment: "reverse_holo", isFirstEdition: false });
  if (variants.holo) out.push({ treatment: "holo", isFirstEdition: false });
  if (variants.firstEdition) out.push({ treatment: "normal", isFirstEdition: true });
  if (variants.wPromo) out.push({ treatment: "stamped", isFirstEdition: false });

  // Garantia: sempre ao menos uma variante.
  if (out.length === 0) out.push({ treatment: "normal", isFirstEdition: false });
  return out;
}

/** Ordem de raridade pra ordenação visual (raras > comuns). */
export function rarityOrder(rarity?: string): number {
  if (!rarity) return 0;
  const r = rarity.toLowerCase();
  if (r.includes("hyper") || r.includes("secret")) return 100;
  if (r.includes("special illustration")) return 95;
  if (r.includes("illustration")) return 90;
  if (r.includes("alt") || r.includes("full art")) return 85;
  if (r.includes("ultra")) return 80;
  if (r.includes("double rare")) return 70;
  if (r.includes("holo")) return 60;
  if (r.includes("rare")) return 50;
  if (r.includes("uncommon")) return 30;
  if (r.includes("common")) return 10;
  return 0;
}

/** Normaliza nome pra busca (lowercase + sem acentos). */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}
