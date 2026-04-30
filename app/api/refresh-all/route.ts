import { prisma } from '@/lib/prisma';
import { scrapeFsForSku } from '@/lib/fsScraper';

export async function POST() {
  const rows = await prisma.skuRecord.findMany();
  for (const row of rows) {
    const data = await scrapeFsForSku(row.internalSku);
    await prisma.skuRecord.update({ where: { id: row.id }, data: { ...data, lastChecked: new Date() } });
  }
  return Response.json({ ok: true });
}
