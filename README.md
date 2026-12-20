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
npm install
npm run dev      # http://localhost:3000
```

### Environment variables (`web/.env`)

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_SECRET` | Must match the API's `BETTER_AUTH_SECRET` |
| `BETTER_AUTH_URL` | Public URL of this client (e.g. `http://localhost:3000`) |
| `BASE_API_URL` | Express API base URL (e.g. `http://localhost:8000`) |
| `MONGODB_URI` | MongoDB connection string used by the BetterAuth adapter |
| `DB_NAME` | MongoDB database name (e.g. `BecheDaw`) |
| `DB_PASSWORD` | Optional, if your URI reads the password from env |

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

- Deploy on Vercel and set the environment variables above (`BASE_API_URL` must
  point at the deployed API).
- On the API, set `CLIENT_URL` to this deployed origin (comma-separated list is
  supported) so CORS and Stripe redirects work.
- Register the Stripe webhook `https://<api-domain>/api/payments/webhook` for the
  `checkout.session.completed` event before testing live payments.
- Keep `BETTER_AUTH_SECRET` identical on client and API.

## Roadmap

- BecheDaw AI shopping assistant (Gemini, grounded in live listings).
- Demo seed script for users, listings, orders, and reviews.
- In-app notifications for listing approval and order updates.
