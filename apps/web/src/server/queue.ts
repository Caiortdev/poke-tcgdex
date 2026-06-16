import "server-only";
import { Queue } from "bullmq";
import IORedis from "ioredis";
import { QueueName } from "@poke-tcg/queue";
import { env } from "~/env";

const globalForQueue = globalThis as unknown as {
  redis?: IORedis;
  queues?: Record<QueueName, Queue>;
};

const redis =
  globalForQueue.redis ??
  new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });

if (env.NODE_ENV !== "production") globalForQueue.redis = redis;

function makeQueue(name: QueueName) {
  return new Queue(name, { connection: redis });
}

const queues =
  globalForQueue.queues ??
  ({
    [QueueName.SyncCatalog]: makeQueue(QueueName.SyncCatalog),
    [QueueName.SyncPrices]: makeQueue(QueueName.SyncPrices),
  } as Record<QueueName, Queue>);

if (env.NODE_ENV !== "production") globalForQueue.queues = queues;

export { queues, QueueName };
