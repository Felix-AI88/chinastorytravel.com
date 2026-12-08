# China Story Travel — website

Static English website for US travelers (Next.js static export). No database, no server, no payments:
visitors browse tours and send quote/booking requests that reach **inquiry@chinastorytravel.com**.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # writes the static site to ./out
```

## Deploy (Cloudflare Pages)

- Build command: `npm run build`
- Build output directory: `out`
- Node version: 20 or newer (env var `NODE_VERSION=22`)
- Optional environment variables: see `.env.example`.

`public/_redirects` keeps the old URLs (`/about.html`, `/routes.html`…) working with 301s, and
`public/_headers` sets security and caching headers. Any static host works; only those two files are
Cloudflare-specific.

## How requests reach you

Every form (free quote, tailor-made planner, booking request, advisor call, review) creates a reference
number like `CST-7K2Q9M`.

- **Recommended:** create a free Web3Forms access key for inquiry@chinastorytravel.com and set
  `NEXT_PUBLIC_FORM_ENDPOINT=https://api.web3forms.com/submit` and `NEXT_PUBLIC_FORM_ACCESS_KEY`.
  Requests are then emailed to you directly.
- **Without it:** the visitor's own email app opens with the request pre-filled to inquiry@…; the
  thank-you page shows the text with a copy button in case no email app is set up.

## Editing content

| What | Where |
| --- | --- |
| Tours, prices, itineraries | `src/lib/db/seed/tours.ts` (`priceConfirmed: true` removes the "sample price" label) |
| Destinations, travel styles | `src/lib/db/seed/destinations.ts` |
| Travel guide articles, FAQ | `src/lib/db/seed/articles.ts` |
| Brand, contact, company/license info | `src/config/site.ts` |
| Reviews (real ones only) | `src/content/data.ts` → `REVIEWS` |
| Legal pages (drafts, need review) | `src/content/legal.ts` |
| Photos | `public/images/` then `npm run images` (credits in `public/images/credits.json`) |

Push to the deploy branch and the host rebuilds the site.

## Before going live

- Confirm or adjust the eight sample tour prices.
- Fill in the company legal name and China travel agency license number in `src/config/site.ts`.
- Have the privacy policy, terms and cancellation policy reviewed, then set `legalPagesReviewed: true`.
- Set up the Web3Forms key (above) and send yourself a test request.
