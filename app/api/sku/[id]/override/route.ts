import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const form = await req.formData();
  const { id } = await params;
  await prisma.skuRecord.update({
    where: { id: Number(id) },
    data: {
      manualTitle: String(form.get('manualTitle') || '') || null,
      manualUrl: String(form.get('manualUrl') || '') || null,
      manualPrice: String(form.get('manualPrice') || '') || null,
      manualNotes: String(form.get('manualNotes') || '') || null,
      notes: String(form.get('manualNotes') || '') || null,
    }
  });
  revalidatePath('/');
  return Response.redirect(new URL('/', req.url));
}
