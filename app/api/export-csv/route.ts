import { prisma } from '@/lib/prisma';

export async function GET() {
  const rows = await prisma.skuRecord.findMany({ orderBy: { internalSku: 'asc' } });
  const headers = ['Internal SKU','FS matched product title','FS product URL','FS price','Availability','Data rate','Form factor','Reach','Connector','Compatibility','Last checked','Match confidence','Notes'];
  const lines = [headers.join(',')];
  for (const r of rows) {
    const vals = [
      r.internalSku, r.manualTitle ?? r.matchedTitle ?? '', r.manualUrl ?? r.matchedUrl ?? '', r.manualPrice ?? r.price ?? '',
      r.stockStatus ?? r.availability ?? '', r.dataRate ?? '', r.formFactor ?? '', r.reach ?? '', r.connector ?? '',
      r.compatibility ?? '', r.lastChecked?.toISOString() ?? '', String(r.matchConfidence), r.manualNotes ?? r.notes ?? r.lastError ?? ''
    ].map(v => `"${String(v).replaceAll('"', '""')}"`);
    lines.push(vals.join(','));
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="fs-pricing-export.csv"'
    }
  });
}
