import {
  CreateBucketCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { env } from "../env";
import { logger } from "./logger";

/**
 * Cliente S3 apontando pro MinIO local.
 * MinIO é S3-compatible; usamos path-style addressing.
 */

const s3 = new S3Client({
  endpoint: env.MINIO_ENDPOINT,
  region: env.MINIO_REGION,
  credentials: {
    accessKeyId: env.MINIO_ACCESS_KEY,
    secretAccessKey: env.MINIO_SECRET_KEY,
  },
  forcePathStyle: true,
});

const BUCKET = env.MINIO_BUCKET;

/** Garante que o bucket existe e tem policy public-read. Idempotente. */
export async function ensureBucket() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: BUCKET }));
    return;
  } catch {
    logger.info({ bucket: BUCKET }, "creating MinIO bucket");
    await s3.send(new CreateBucketCommand({ Bucket: BUCKET }));
    await s3.send(
      new PutBucketPolicyCommand({
        Bucket: BUCKET,
        Policy: JSON.stringify({
          Version: "2012-10-17",
          Statement: [
            {
              Effect: "Allow",
              Principal: { AWS: ["*"] },
              Action: ["s3:GetObject"],
              Resource: [`arn:aws:s3:::${BUCKET}/*`],
            },
          ],
        }),
      }),
    );
  }
}

/** Faz upload se o objeto ainda não existir. Retorna a URL pública. */
export async function uploadIfMissing(
  key: string,
  body: Buffer | Uint8Array,
  contentType: string,
): Promise<string> {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
  } catch {
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    logger.debug({ key }, "uploaded to MinIO");
  }
  return publicUrl(key);
}

/** URL pública (servida via CDN em prod). */
export function publicUrl(key: string): string {
  return `${env.MINIO_PUBLIC_URL.replace(/\/$/, "")}/${BUCKET}/${key}`;
}

/** Faz mirror de uma imagem de URL externa pro MinIO. */
export async function mirrorImage(
  sourceUrl: string,
  key: string,
): Promise<string | undefined> {
  try {
    const res = await fetch(sourceUrl, {
      headers: { "User-Agent": "poke-tcg/0.1 (mirror)" },
    });
    if (!res.ok) {
      logger.warn({ sourceUrl, status: res.status }, "image fetch failed");
      return undefined;
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    const contentType = res.headers.get("content-type") ?? "image/webp";
    return await uploadIfMissing(key, buffer, contentType);
  } catch (err) {
    logger.warn({ err, sourceUrl }, "mirrorImage error");
    return undefined;
  }
}
