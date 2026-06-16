import { env } from "../env";
import { logger } from "./logger";

/**
 * Cliente mínimo da TCGdex REST API.
 * Docs: https://tcgdex.dev/rest
 */

export type TcgdexLanguage =
  | "en"
  | "pt-br"
  | "ja"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "ko"
  | "zh-tw";

export type TcgdexSetBrief = {
  id: string;
  name: string;
  logo?: string;
  symbol?: string;
  cardCount: { total: number; official: number };
};

export type TcgdexSetFull = TcgdexSetBrief & {
  serie: { id: string; name: string };
  releaseDate?: string;
  cards: TcgdexCardBrief[];
};

export type TcgdexCardBrief = {
  id: string;
  localId: string;
  name: string;
  image?: string;
};

export type TcgdexCardFull = TcgdexCardBrief & {
  rarity?: string;
  category?: string; // Pokemon | Trainer | Energy
  hp?: number;
  types?: string[];
  illustrator?: string;
  variants?: {
    firstEdition?: boolean;
    holo?: boolean;
    normal?: boolean;
    reverse?: boolean;
    wPromo?: boolean;
  };
  set: { id: string; name: string };
};

class TcgdexClient {
  constructor(private baseUrl = env.TCGDEX_API_URL) {}

  private async fetchJson<T>(path: string): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    logger.debug({ url }, "tcgdex GET");
    const res = await fetch(url, {
      headers: { "User-Agent": "poke-tcg/0.1 (https://poketcg.com.br)" },
    });
    if (!res.ok) {
      throw new Error(`TCGdex ${res.status} on ${path}`);
    }
    return (await res.json()) as T;
  }

  /** Lista de sets em um idioma. */
  listSets(language: TcgdexLanguage): Promise<TcgdexSetBrief[]> {
    return this.fetchJson(`/${language}/sets`);
  }

  /** Detalhe de um set (inclui lista de cards do set). */
  getSet(language: TcgdexLanguage, setId: string): Promise<TcgdexSetFull> {
    return this.fetchJson(`/${language}/sets/${setId}`);
  }

  /** Detalhe completo de uma carta. */
  getCard(language: TcgdexLanguage, cardId: string): Promise<TcgdexCardFull> {
    return this.fetchJson(`/${language}/cards/${cardId}`);
  }

  /**
   * Constrói a URL da imagem em alta qualidade.
   * TCGdex serve via path: <baseImage>/high.webp ou /low.webp
   */
  static buildImageUrl(baseImage: string | undefined, quality: "low" | "high" = "high") {
    if (!baseImage) return undefined;
    return `${baseImage}/${quality}.webp`;
  }
}

export const tcgdex = new TcgdexClient();
