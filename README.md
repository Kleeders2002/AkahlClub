# Akahl Club — Subscription Platform

Subscription-based premium-content platform (e-commerce) built for **Akahl Style**, a bespoke tailoring brand (Caracas / Miami). Status: **ready for launch**.

## What it does

- Membership subscriptions with **Stripe** (checkout, billing, webhooks)
- Premium content access per subscription tier
- Authentication with JWT + bcrypt, password management
- Bilingual interface (English / Spanish via i18next)

## Architecture

Two independent services in this repo:

```
src/      → React 19 SPA (Vite) — customer portal
server/   → Node.js + Express 5 REST API
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite · React Router 7 · Tailwind CSS · i18next · Heroicons / Lucide |
| Backend | Node.js + Express 5 · JWT auth |
| ORM / DB | Prisma 5 + PostgreSQL (Neon) |
| Payments | Stripe API (subscriptions + webhooks) |
| Deploys | Frontend on Vercel · API on Render |

## Development

```bash
# frontend
npm install
npm run dev

# backend
cd server
npm install
npx prisma migrate dev
npm run dev
```

---

**Built by Kleeders Ortiz** · [vividstudio.dev](https://vividstudio.dev) · kleeders@vividstudio.dev
