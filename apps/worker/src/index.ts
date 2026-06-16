import { Worker } from "bullmq";
import IORedis from "ioredis";
import { QueueName } from "@poke-tcg/queue";
import { env } from "./env";
import { logger } from "./lib/logger";
import { syncCatalog } from "./jobs/sync-catalog";
import { setupSchedules } from "./scheduler";

const connection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });

connection.on("connect", () =>
  logger.info({ url: env.REDIS_URL }, "redis connected"),
);
connection.on("error", (err) => logger.error({ err }, "redis error"));

const workers = [
  new Worker(QueueName.SyncCatalog, syncCatalog, {
    connection,
    concurrency: 1,
  }),
];

for (const w of workers) {
  w.on("ready", () => logger.info({ queue: w.name }, "worker ready"));
  w.on("active", (job) =>
    logger.info({ queue: w.name, jobId: job.id }, "job started"),
  );
  w.on("completed", (job, result) =>
    logger.info({ queue: w.name, jobId: job.id, result }, "job completed"),
  );
  w.on("failed", (job, err) =>
    logger.error({ queue: w.name, jobId: job?.id, err }, "job failed"),
  );
}

void setupSchedules(connection);

const shutdown = async (signal: string) => {
  logger.info({ signal }, "shutting down");
  await Promise.all(workers.map((w) => w.close()));
  await connection.quit();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
