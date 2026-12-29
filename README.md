# Homelengo Real Estate SaaS Platform (Next.js 15 + Node.js)

Converted from the static **Homelengo v1.0.1** HTML/CSS/JS template (preserved untouched in `_legacy_template/`) into a dynamic multi-tenant Real Estate Marketplace SaaS & Visual CMS built with **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **PostgreSQL 16 + PostGIS (Prisma)**, **Recharts**, and **Zod**.

## Quick Start (Runs Immediately Without External DB)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
When `DATABASE_URL` is not configured locally, Homelengo persists all data (properties, favorites, saved searches, leads, bookings, conversations, subscriptions, and CMS revisions) into `.data/homelengo-db.json` so every workflow works out of the box.

### One-Click Demo Accounts (Password: `Password123!`)
| Role | Email | Default Workspace |
| :--- | :--- | :--- |
| **Super Admin (Visual CMS)** | `admin@homelengo.com` | `/admin/cms` |
| **Agency Owner** | `agency@homelengo.com` | `/dashboard` |
| **Buyer / Renter** | `buyer@homelengo.com` | `/dashboard` |

## Dynamic Visual CMS Studio (`/admin/cms`)
- **Homepage Switcher:** Activate any of the 6 Homelengo designs (`HOME_01`–`HOME_06`) without code changes.
- **Section Builder:** Enable/disable, reorder, and edit headings, rotating words, descriptions, images, surfaces, and limits.
- **Theme Customizer:** Live CSS custom property tokens for brand colors, Google Font pairings (`Manrope`, `Rubik`, `Poppins`, `Inter`), border radius scale, RTL toggle, header variant, footer toggle, and contact info.
- **Menus & SEO Editor:** Edit header navigation links, SEO defaults, OG images, indexing rules, and preview live Google SERP snippets.
- **Draft Preview & 1-Click Rollback:** Save drafts safely, inspect responsive Desktop/Tablet/Mobile previews via `/api/draft`, publish numbered immutable snapshots (`v2`, `v3`, ...), and roll back to any prior version in one click.

## Key Routes
- **Public:** `/` (supports `?home=HOME_01..HOME_06`), `/properties` (`layout=halfmap|topmap|sidebar`, `view=grid|list`), `/properties/[slug]` (`gallery=V1_MOSAIC|V2_CAROUSEL|V3_MASONRY|V4_STAGE_THUMBS`), `/agents`, `/agents/[slug]`, `/agencies`, `/pricing`, `/blog`, `/blog/[slug]`, `/about`, `/services`, `/faq`, `/contact`, `/privacy-policy`, `/terms`, `/cookies`
- **Auth:** `/login`, `/register`
- **Dashboard:** `/dashboard`, `/dashboard/properties`, `/dashboard/properties/new`, `/dashboard/inquiries`, `/dashboard/bookings`, `/dashboard/messages`, `/dashboard/favorites`, `/dashboard/saved-searches`, `/dashboard/billing`, `/dashboard/reviews`, `/dashboard/profile`
- **Admin:** `/admin`, `/admin/cms`, `/admin/moderation`, `/admin/plans`

## Production Deployment Setup (PostgreSQL + PostGIS + Redis + Stripe)
1. Copy `.env.example` to `.env` and populate `DATABASE_URL`, `SESSION_SECRET`, `REDIS_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `R2_*`, and `RESEND_API_KEY`.
2. Start local Postgres/PostGIS & Redis via `docker compose up -d`.
3. Generate & migrate schema: `npm run prisma:generate && npm run prisma:migrate`.
4. Run background worker (`saved-search-alerts`, `billing-grace-sweep`, emails): `npm run worker`.
5. Build & run production server: `npm run build && npm start`.
