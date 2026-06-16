import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { createCaller } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";

/**
 * Caller pra usar tRPC direto em RSC (sem rede).
 * Compartilhado entre componentes do mesmo render via React `cache`.
 */
export const api = cache(async () => {
  const h = new Headers(await headers());
  h.set("x-trpc-source", "rsc");
  const ctx = await createTRPCContext({ headers: h });
  return createCaller(ctx);
});
