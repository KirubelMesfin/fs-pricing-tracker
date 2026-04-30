import { PrismaClient } from '@prisma/client';
import { scrapeFsForSku } from '../lib/fsScraper';

const prisma = new PrismaClient();

async function main() {
  const rows = await prisma.skuRecord.findMany();
  for (const row of rows) {
    const data = await scrapeFsForSku(row.internalSku);
    await prisma.skuRecord.update({ where: { id: row.id }, data: { ...data, lastChecked: new Date() } });
    console.log(`Refreshed ${row.internalSku}`);
  }
}

main().finally(async () => prisma.$disconnect());
