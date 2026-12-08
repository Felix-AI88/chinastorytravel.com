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

- Requests are sent through Web3Forms (access key for inquiry@chinastorytravel.com is the default in
  `src/lib/submit.ts`; override with `NEXT_PUBLIC_FORM_ENDPOINT` / `NEXT_PUBLIC_FORM_ACCESS_KEY`) and
  arrive in the inbox directly.
- If the form service can't be reached, the visitor's own email app opens with the request pre-filled;
  the thank-you page shows the text with a copy button.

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
