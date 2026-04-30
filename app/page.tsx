import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

async function refreshOne(id: number) {
  'use server';
  await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'}/api/sku/${id}/refresh`, { method: 'POST' });
  revalidatePath('/');
}

async function refreshAll() {
  'use server';
  await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'}/api/refresh-all`, { method: 'POST' });
  revalidatePath('/');
}

export default async function Dashboard() {
  const rows = await prisma.skuRecord.findMany({ orderBy: { internalSku: 'asc' } });
  const loadedCount = rows.length;

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">FS.com Pricing Tracker</h1>
        <div className="flex gap-2">
          <form action={refreshAll}><button className="rounded bg-blue-600 px-3 py-2 text-white">Refresh all SKUs</button></form>
          <a className="rounded bg-emerald-600 px-3 py-2 text-white" href="/api/export-csv">Export CSV</a>
        </div>
      </div>
      <div className="overflow-x-auto rounded border bg-white">
        <div className="border-b bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Loaded SKU records: <span className="font-semibold">{loadedCount}</span>
          {loadedCount === 0 ? ' (no records found — run migrate + seed)' : ''}
        </div>
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>{['Internal SKU','FS matched product title','FS product URL','FS price','Availability','Data rate','Form factor','Reach','Connector','Compatibility','Last checked','Match confidence','Notes','Actions'].map(h => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-t align-top">
                <td className="px-3 py-2 font-medium">{r.internalSku}</td>
                <td className="px-3 py-2">{r.manualTitle ?? r.matchedTitle ?? '-'}</td>
                <td className="px-3 py-2 max-w-56 truncate"><a className="text-blue-600" href={r.manualUrl ?? r.matchedUrl ?? '#'} target="_blank">{r.manualUrl ?? r.matchedUrl ?? '-'}</a></td>
                <td className="px-3 py-2">{r.manualPrice ?? r.price ?? '-'}</td>
                <td className="px-3 py-2">{r.stockStatus ?? r.availability ?? '-'}</td>
                <td className="px-3 py-2">{r.dataRate ?? '-'}</td>
                <td className="px-3 py-2">{r.formFactor ?? '-'}</td>
                <td className="px-3 py-2">{r.reach ?? '-'}</td>
                <td className="px-3 py-2">{r.connector ?? '-'}</td>
                <td className="px-3 py-2">{r.compatibility ?? '-'}</td>
                <td className="px-3 py-2">{r.lastChecked ? new Date(r.lastChecked).toLocaleString() : '-'}</td>
                <td className="px-3 py-2">{r.matchConfidence}%</td>
                <td className="px-3 py-2">{r.manualNotes ?? r.notes ?? r.lastError ?? '-'}</td>
                <td className="px-3 py-2 space-y-2">
                  <form action={refreshOne.bind(null, r.id)}><button className="rounded bg-indigo-600 px-2 py-1 text-white">Refresh</button></form>
                  <form action={`/api/sku/${r.id}/override`} method="post" className="space-y-1">
                    <input name="manualTitle" placeholder="Manual title" className="w-40 border px-1" />
                    <input name="manualUrl" placeholder="Manual URL" className="w-40 border px-1" />
                    <input name="manualPrice" placeholder="Manual price" className="w-40 border px-1" />
                    <input name="manualNotes" placeholder="Notes" className="w-40 border px-1" />
                    <button className="rounded bg-slate-700 px-2 py-1 text-white">Save</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
