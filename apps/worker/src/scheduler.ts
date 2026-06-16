import { Queue } from "bullmq";
import type IORedis from "ioredis";
import { QueueName, type CatalogLanguage } from "@poke-tcg/queue";
import { logger } from "./lib/logger";

/**
 * Configura repeat jobs (cron-like) via BullMQ.
 * - `sync-catalog`: todo dia às 3am UTC pega novidades do TCGdex
 *
 * Idempotente — pode ser chamado a cada boot.
 */
export async function setupSchedules(connection: IORedis) {
  const catalogQueue = new Queue(QueueName.SyncCatalog, { connection });

  await catalogQueue.upsertJobScheduler(
    "daily-catalog",
    { pattern: "0 3 * * *", tz: "UTC" },
    {
      name: "sync-catalog-daily",
      data: { languages: ["en"] satisfies CatalogLanguage[] },
      opts: { removeOnComplete: 100, removeOnFail: 50 },
    },
  );

  logger.info("schedule configurado (sync-catalog 3am UTC)");
}
