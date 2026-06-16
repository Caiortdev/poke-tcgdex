/**
 * Valida URLs de `logo_url` via HEAD request — se 404, seta como NULL
 * pra que a UI caia no fallback de symbol_url. Idempotente.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const CONCURRENCY = 16;

async function head(url: string): Promise<boolean> {
  try {
    const r = await fetch(url, { method: "HEAD" });
    return r.ok;
  } catch {
    return false;
  }
}

async function main() {
  console.log("🔍 validando URLs de logo nos sets...");
  const sets = await prisma.set.findMany({
    where: { logoUrl: { not: null } },
    select: { id: true, code: true, logoUrl: true },
  });
  console.log(`📊 ${sets.length} sets pra validar`);

  let invalid = 0;
  for (let i = 0; i < sets.length; i += CONCURRENCY) {
    const batch = sets.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (s) => ({ s, ok: await head(s.logoUrl!) })),
    );
    for (const { s, ok } of results) {
      if (!ok) {
        await prisma.set.update({
          where: { id: s.id },
          data: { logoUrl: null },
        });
        invalid++;
        console.log(`  ✗ ${s.code} — logo inválido, removido`);
      }
    }
    process.stdout.write(
      `  progresso: ${Math.min(i + CONCURRENCY, sets.length)}/${sets.length}\r`,
    );
  }

  console.log(`\n✅ ${invalid} URLs inválidas limpas.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
