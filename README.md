# Oli — Maison de Bougies

A full-stack luxury candle store built from the `Upload/saanjh-candles.html` design.

- **Next.js 16** (App Router, TypeScript, Cache Components)
- **Tailwind CSS v4**: theme tokens in `src/app/globals.css` (`@theme`)
- **PostgreSQL + Prisma 7** (`prisma-client` generator + `@prisma/adapter-pg`)
- **Zustand**: bag persisted to `localStorage`

## Setup

```bash
cp .env.example .env          # then set DATABASE_URL
npm install                   # also runs `prisma generate`
npx prisma generate
npx prisma db push            # create tables
npx prisma db seed            # 3 scent families, 9 candles, 27 jar sizes
npm run dev                   # http://localhost:3000
```

`npm run build` prerenders the catalogue from the database, so PostgreSQL must be reachable at build time.
Running the seed again resets stock levels. It never deletes orders.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run db:push` / `db:seed` | Prisma schema push / seed |
| `npm run images:generate` | Re-render `public/images/candles/*.svg` from the DB |

## API

| Method | Route | Notes |
| --- | --- | --- |
| GET | `/api/products?category=woody&bestseller=true` | Candles with category + jar variants |
| GET | `/api/products/[slug]` | Full detail and scent pyramid |
| POST | `/api/orders` | Validates against live prices and stock, computes shipping and COD fee, then saves in a `$transaction` |
| GET | `/api/orders/[orderNumber]` | Receipt |

`POST /api/orders` returns `201 { orderNumber, totalAmount }`. On failure it returns `{ error, code, details }`, with `code` one of:

- `VALIDATION_ERROR` (422)
- `PRICE_CHANGED` (409)
- `OUT_OF_STOCK` (409)
- `ITEM_UNAVAILABLE` (422)
- `INVALID_COUPON` (422)
- `COD_LIMIT` (422)
- `QUANTITY_LIMIT` (422)

## Pricing rules (`src/lib/pricing.ts`)

- Total = subtotal − discount + shipping (+ COD fee). No GST is added or shown.
- Shipping is free from ₹1,999; below that it costs ₹99.
- Cash on Delivery adds a ₹49 handling fee and is limited to orders up to ₹15,000.
- Gift codes: `DUSK10` (10% off), `OLI15` (15% off).
- Only UPI is offered at checkout. Card and COD are built but hidden; set `ENABLE_EXTRA_PAYMENT_METHODS = true` to turn them back on.

## Payments

Payments are **simulated**. Card and UPI orders are stored as `PAID` with a generated transaction ID; Cash on Delivery orders stay `PENDING`.
Only the card brand and last 4 digits ever reach the server. To take real payments, plug a gateway such as Razorpay or Stripe into `createOrder` in `src/lib/orders.ts`.
