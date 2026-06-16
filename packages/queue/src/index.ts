// Tipagem das filas BullMQ compartilhada entre web e worker.
// Catálogo via TCGdex (fonte única).

export const QueueName = {
  /** Catálogo (Sets + Cards + Variants + imagens) via TCGdex. */
  SyncCatalog: "sync-catalog",
} as const;

export type QueueName = (typeof QueueName)[keyof typeof QueueName];

/** Idiomas suportados pelo TCGdex. */
export type CatalogLanguage =
  | "en"
  | "pt-br"
  | "ja"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "ko"
  | "zh-tw";

export type SyncCatalogPayload = {
  /** Idiomas a sincronizar. Default: `["en"]`. */
  languages?: CatalogLanguage[];
  /** Códigos de set específicos. Omitido = todos os sets do idioma. */
  setCodes?: string[];
  /** Força re-download mesmo se já existir no DB. */
  force?: boolean;
  /** Mirror das imagens pro MinIO (sync inicial usa false). */
  mirrorImages?: boolean;
};

export type JobPayloads = {
  [QueueName.SyncCatalog]: SyncCatalogPayload;
};
