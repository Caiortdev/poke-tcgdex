import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed inicial — placeholder");
  // O sync real do catálogo (via pokemontcg.io) acontece pelo job BullMQ.
  // Este seed só garante que o DB está vivo após migrate.
  const userCount = await prisma.user.count();
  console.log(`Users: ${userCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
