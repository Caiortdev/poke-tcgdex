/**
 * Aplica extensões + índices `gin_trgm_ops` em cima do schema migrado.
 *
 * Roda DEPOIS de `prisma migrate dev/deploy` porque depende de a tabela `cards` existir.
 * É idempotente — pode rodar quantas vezes quiser.
 *
 * Por que não está numa migration Prisma? Porque Prisma usa timestamp atual ao gerar
 * a `init` migration; uma migration custom com timestamp fixo seria aplicada antes do
 * init e falharia. Quando o schema estabilizar, vira migration regular via
 * `prisma migrate dev --create-only --name trgm_index`.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔧 aplicando extensões pg_trgm/unaccent e índices gin...");

  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS pg_trgm;`);
  await prisma.$executeRawUnsafe(`CREATE EXTENSION IF NOT EXISTS unaccent;`);

  // Substitui o b-tree default que o Prisma cria por causa do `@@index`
  await prisma.$executeRawUnsafe(
    `DROP INDEX IF EXISTS "cards_name_normalized_idx";`,
  );
  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "cards_name_normalized_trgm_idx"
     ON "cards" USING gin ("name_normalized" gin_trgm_ops);`,
  );

  // Index trigram também no nome original — busca cross-idioma sem normalizar
  await prisma.$executeRawUnsafe(
    `CREATE INDEX IF NOT EXISTS "cards_name_trgm_idx"
     ON "cards" USING gin ("name" gin_trgm_ops);`,
  );

  console.log("✅ índices pg_trgm prontos");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
