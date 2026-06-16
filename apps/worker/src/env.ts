import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().default("redis://redis:6379"),
  MINIO_ENDPOINT: z.string().url(),
  MINIO_PUBLIC_URL: z.string().url(),
  MINIO_ACCESS_KEY: z.string(),
  MINIO_SECRET_KEY: z.string(),
  MINIO_BUCKET: z.string().default("poke-tcg-cards"),
  MINIO_REGION: z.string().default("us-east-1"),
  TCGDEX_API_URL: z.string().url().default("https://api.tcgdex.net/v2"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Worker env inválida:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
