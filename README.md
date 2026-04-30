# FS Pricing Tracker MVP

Internal web app to track FS.com pricing/details for 10 internal SKUs.

## Stack
- Next.js + TypeScript
- Tailwind CSS
- SQLite + Prisma
- Playwright (public-page scraping only)

## Features
- Dashboard table for 10 seeded SKUs
- Refresh one SKU or refresh all
- CSV export
- Manual overrides (title, URL, price, notes)
- Match confidence score
- Error states:
  - missing product page
  - unavailable price
  - multiple possible matches
  - blocked request

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Install Playwright browser:
   ```bash
   npx playwright install chromium
   ```
3. Create DB and client:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```
4. Seed SKUs:
   ```bash
   npm run db:seed
   ```
5. Run app:
   ```bash
   npm run dev
   ```
6. Open http://localhost:3000

## Notes on crawling boundaries
- Scraper only targets publicly accessible FS.com pages.
- App does **not** bypass login, CAPTCHA, robots, anti-bot, or rate limits.
- If blocked/captcha-like responses are found, it records `blocked request`.

## Optional CLI refresh
```bash
npm run refresh
```
