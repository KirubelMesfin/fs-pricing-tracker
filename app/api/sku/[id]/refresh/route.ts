import { prisma } from '@/lib/prisma';
import { scrapeFsForSku } from '@/lib/fsScraper';

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await prisma.skuRecord.findUnique({ where: { id: Number(id) } });
  if (!row) return Response.json({ error: 'Not found' }, { status: 404 });

  const data = await scrapeFsForSku(row.internalSku);
  await prisma.skuRecord.update({ where: { id: row.id }, data: { ...data, lastChecked: new Date() } });
  return Response.json({ ok: true });
}
