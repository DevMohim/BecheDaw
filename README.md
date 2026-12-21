# BecheDaw.com — *Old Things, New Homes*

BecheDaw is a full-stack, role-based community marketplace for buying and selling
pre-owned goods. This repository is the **Next.js client**; the Express API lives
in the sibling [`Server`](../Server) repository.

## Live URLs

| Service | URL |
| --- | --- |
| Client | `https://<your-client-domain>` (local: <http://localhost:3000>) |
| API | `https://<your-api-domain>` (local: <http://localhost:8000>) |

> Replace the placeholders above with your deployed Vercel and API domains
> before submission.

## Purpose

Give used items a second life in a trustworthy, moderated marketplace:
verified sellers, admin-reviewed listings, Stripe-hosted checkout, an escrow-like
order lifecycle, and reviews that are only unlocked after a delivered order.

## Features

**Public**
- Home page: hero, popular categories, featured listings (skeleton + retry states), how-it-works, why-choose, testimonials, seller CTA.
- Browse listings with **server-side** search, category/condition/location/price filters, sorting, and pagination.
- Listing details: image gallery, seller trust info, wishlist toggle, Buy Now checkout, related listings.
- Category browsing by slug, about/contact/FAQ/terms/privacy/safety pages.
- Custom 404, 401 (unauthorized) and 403 (forbidden) pages with return-home CTAs.

**Buyer (role: `user`)**
- Dashboard overview with aggregation-backed stats (orders, spend, wishlist, reviews).
- Orders list and order detail timeline; mark delivered; download receipt; leave one review per delivered order.
- Wishlist, submitted reviews, profile editing, and seller-upgrade application with live status.

**Seller (role: `seller`, `sellerStatus: approved`)**
- Pending/rejected sellers see a clear status screen and cannot create or edit listings.
- Recharts-powered overview (sales revenue, order/listing status, monthly trend).
- Create, edit (re-review on save) and delete own listings with Cloudinary image uploads.
- Incoming sales: mark shipped; purchases view; business/profile management.

**Admin (role: `admin`)**
- Platform analytics via MongoDB aggregation pipelines.
- Users: search, ban/unban, promote to seller.
- Sellers: filter applications, approve/reject, suspend.
- Listings: approve/reject, toggle featured, remove.
- Categories CRUD with an active-listing deletion guard.
- Orders and transactions monitoring, review moderation.

**Auth & security**
- BetterAuth (email + password) with the JWT plugin; server actions forward the JWT as a Bearer token to the API.
- Role-gated dashboard routes and role-aware navigation; sessions persist across reloads.
- Shared Zod schemas for form validation on client and server.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui-style Radix components · BetterAuth · MongoDB driver · Zod + React Hook Form · Recharts · Motion · Lucide icons · Sonner.

## Demo credentials

Provision these accounts in your database (register through `/register`, then
apply the role changes noted below). Passwords meet the platform rules
(≥ 6 chars, upper + lower case).

| Role | Email | Password | Provisioning |
| --- | --- | --- | --- |
| Admin | `admin@bechedaw.com` | `Admin@123` | Register, then set `role: "admin"` on the user document |
| Approved seller | `seller@bechedaw.com` | `Seller@123` | Register with **Sell**, then set `sellerStatus: "approved"` |
| Buyer | `buyer@bechedaw.com` | `Buyer@123` | Register with **Buy** (role stays `user`) |

Stripe test checkout: use card `4242 4242 4242 4242`, any future expiry date,
any CVC and any postal code.

> A demo-data seed script (users, listings, orders, reviews) is on the roadmap.
> Until it lands, these accounts must be created manually as described above.

## Local setup

Requirements: Node.js 20+, npm, and the API running locally (see `../Server`).

```bash
# Terminal 1 — Express API (http://localhost:8000)
cd Server && npm run dev

# Terminal 2 — Next.js client (http://localhost:3000)
cd web && npm run dev
```

### Environment variables (`web/.env`)

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_SECRET` | Must match the API's `BETTER_AUTH_SECRET` |
| `BETTER_AUTH_URL` | Public URL of this client (e.g. `http://localhost:3000` or `https://bechedaw.vercel.app`) |
| `BASE_API_URL` | Express API **origin only**, no `/api/v1` (e.g. `http://localhost:8000`). Read at runtime; browser requests go through the `/api/backend/*` proxy |
| `NEXT_PUBLIC_BASE_API_URL` | Optional legacy fallback for `BASE_API_URL`; no longer required (browser code uses the same-origin proxy) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Optional; only set if auth is hosted on a different origin (defaults to current origin) |
| `MONGODB_URI` | MongoDB connection string used by the BetterAuth adapter — **required** |
| `DB_NAME` | MongoDB database name (defaults to `BecheDaw` if unset) |
| `DB_PASSWORD` | Optional, if your URI reads the password from env |
| `GOOGLE_CLIENT_ID` / `GOOGLE_SECREC_KEY` | Google OAuth credentials (secret name matches existing code) |

### npm scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Project structure

```
src/
  app/                 # App Router pages, layouts, error pages, route handlers
    (auth)/            # login / register
    dashboard/         # user, seller, admin dashboards
    listings/          # browse + details
    categories/        # category browsing
    payment/           # Stripe success / cancel
  components/
    home/              # marketing sections
    listings/          # listing cards, filters, buy dialog
    dashboard/         # tables, charts, forms, browsers
    shared/            # navbar, footer, avatars, retry button
    ui/                # buttons, cards, dialogs, fields
  lib/
    apiActions/        # server actions that call the Express API with JWT
    validations/       # shared Zod schemas
    auth.ts            # BetterAuth server config
    auth-client.ts     # BetterAuth React client
```

## Key npm packages

| Package | Why |
| --- | --- |
| `next`, `react`, `react-dom` | App Router framework and UI runtime |
| `better-auth`, `@better-auth/mongo-adapter` | Authentication, sessions, JWT plugin |
| `mongodb` | Database access for the auth adapter |
| `zod`, `react-hook-form`, `@hookform/resolvers` | Validation and forms |
| `recharts` | Dashboard analytics charts |
| `motion` | Subtle page/section animations |
| `lucide-react` | Icon set |
| `sonner` | Toast notifications |
| `@radix-ui/*`, `class-variance-authority`, `clsx`, `tailwind-merge` | UI primitives and class utilities |
| `tailwindcss`, `@tailwindcss/turbopack` | Styling |
| `jose` | JWT helpers |

## Deployment notes

- Deploy on Vercel and set `BASE_API_URL` to the deployed API **origin only**
  (e.g. `https://bechedaw-api.onrender.com`, no `/api/v1`, use `https://`).
  **Required in production** — there is no localhost fallback; if it is
  missing, API routes return a clear "API is not configured" error. Browser
  requests to chat/upload/contact go through the same-origin Next.js proxy
  `/api/backend/*`, which forwards to `BASE_API_URL` using the runtime server
  environment and retries once or twice on network errors / 502 / 503 / 504
  (tolerates sleeping free-tier API instances).
- `web/.env` is gitignored — variables must be added in the Vercel project
  settings (Production and Preview). Missing `MONGODB_URI`/`BETTER_AUTH_SECRET`
  makes `/api/auth/*` return 500 and login/signup fail.
- On the API, set `CLIENT_URL` to this deployed origin (comma-separated list is
  supported) so CORS and Stripe redirects work.
- Register the Stripe webhook `https://<api-domain>/api/payments/webhook` for the
  `checkout.session.completed` event before testing live payments.
- Keep `BETTER_AUTH_SECRET` identical on client and API.

## Roadmap

- BecheDaw AI shopping assistant (Gemini, grounded in live listings).
- Demo seed script for users, listings, orders, and reviews.
- In-app notifications for listing approval and order updates.
