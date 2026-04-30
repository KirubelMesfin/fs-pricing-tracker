import { chromium } from 'playwright';

export type ScrapeResult = {
  matchedTitle?: string;
  matchedUrl?: string;
  price?: string;
  availability?: string;
  dataRate?: string;
  formFactor?: string;
  reach?: string;
  connector?: string;
  compatibility?: string;
  wavelength?: string;
  domDdmSupport?: string;
  stockStatus?: string;
  matchConfidence: number;
  lastError?: string;
};

function pickByLabel(specs: Record<string, string>, keys: string[]): string | undefined {
  const found = Object.entries(specs).find(([k]) => keys.some(key => k.toLowerCase().includes(key)));
  return found?.[1];
}

export async function scrapeFsForSku(sku: string): Promise<ScrapeResult> {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: 'Mozilla/5.0 (compatible; internal-pricing-tracker/1.0)' });
  const page = await context.newPage();

  try {
    await page.goto(`https://www.fs.com/search_result?keywords=${encodeURIComponent(sku)}`, { waitUntil: 'domcontentloaded', timeout: 30000 });

    const blocked = await page.locator('text=/captcha|verify|blocked/i').first().isVisible().catch(() => false);
    if (blocked) return { matchConfidence: 0, lastError: 'blocked request' };

    const firstProduct = page.locator('a[href*="/products/"]').first();
    if (!(await firstProduct.isVisible().catch(() => false))) {
      return { matchConfidence: 0, lastError: 'missing product page' };
    }

    const title = (await firstProduct.textContent())?.trim() || '';
    const href = await firstProduct.getAttribute('href');
    const url = href?.startsWith('http') ? href : `https://www.fs.com${href}`;

    const titleNorm = title.toUpperCase();
    const skuNorm = sku.toUpperCase();
    const contains = titleNorm.includes(skuNorm);
    const partial = titleNorm.includes(skuNorm.split('-')[0]);
    const confidence = contains ? 95 : partial ? 70 : 45;

    const possibleMatches = await page.locator('a[href*="/products/"]').count();

    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    const price = (await page.locator('[class*="price"], .our_price, .price').first().textContent().catch(() => null))?.trim() || undefined;

    const availability = (await page.locator('text=/in stock|ships|lead time|out of stock/i').first().textContent().catch(() => null))?.trim() || undefined;

    const rows = page.locator('table tr');
    const rowCount = await rows.count();
    const specs: Record<string, string> = {};
    for (let i = 0; i < rowCount; i++) {
      const key = (await rows.nth(i).locator('th,td').nth(0).textContent().catch(() => null))?.trim();
      const val = (await rows.nth(i).locator('th,td').nth(1).textContent().catch(() => null))?.trim();
      if (key && val) specs[key] = val;
    }

    return {
      matchedTitle: title,
      matchedUrl: url,
      price,
      availability,
      dataRate: pickByLabel(specs, ['data rate', 'rate', 'speed']),
      formFactor: pickByLabel(specs, ['form type', 'form factor']),
      reach: pickByLabel(specs, ['max cable distance', 'distance', 'reach']),
      connector: pickByLabel(specs, ['connector']),
      compatibility: pickByLabel(specs, ['compatible brands', 'compatibility']),
      wavelength: pickByLabel(specs, ['wavelength']),
      domDdmSupport: pickByLabel(specs, ['dom', 'ddm']),
      stockStatus: availability,
      matchConfidence: possibleMatches > 1 ? Math.max(30, confidence - 20) : confidence,
      lastError: !price ? 'unavailable price' : (possibleMatches > 1 ? 'multiple possible matches' : undefined)
    };
  } catch {
    return { matchConfidence: 0, lastError: 'blocked request' };
  } finally {
    await context.close();
    await browser.close();
  }
}
