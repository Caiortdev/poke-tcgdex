import { NextResponse } from "next/server";
import { env } from "~/env";
import { queues, QueueName } from "~/server/queue";

export const runtime = "nodejs";

/**
 * Rota dev — dispara um sync-catalog na fila.
 * Só funciona em desenvolvimento; em prod retorna 404.
 */
export async function POST(req: Request) {
  if (env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const job = await queues[QueueName.SyncCatalog].add(
    "manual-sync",
    {
      languages: body.languages ?? ["en"],
      setCodes: body.setCodes,
      force: body.force ?? false,
    },
    { removeOnComplete: true, removeOnFail: 50 },
  );

  return NextResponse.json({ ok: true, jobId: job.id });
}
