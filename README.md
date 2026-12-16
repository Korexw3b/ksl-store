# KSL — Korex Smart Luxury · Mobile storefront

**Style Into Confidence.** A mobile-first e-commerce site for KSL (sneakers, wristwatches, caps, accessories) with WhatsApp checkout and an admin dashboard.

Stack: Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Motion (Framer Motion) · Zustand · Supabase (Postgres, Auth, Storage).

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

With no database configured the site runs in **preview mode**: a clearly-labelled sample catalogue and stock photos are shown so every customer feature can be tried. Account sign-in and the admin dashboard show **"Awaiting configuration"**. Nothing is simulated.

## Your Supabase project (already set up)

- Project: **ksl-store** (`vmwdaaylwcpflcoyjnmu`, London region), on your Supabase account.
- Both migrations in `supabase/migrations/` have been applied, and the four starter categories exist.
- `.env.local` for this project:
  ```
  NEXT_PUBLIC_SUPABASE_URL=https://vmwdaaylwcpflcoyjnmu.supabase.co
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YaGFKJGPBIcmpL-Jvz55Wg_5d6hHk0V
  ```
  (The publishable key is designed to be public; the database rules protect the data.)
- **Remaining step: create your admin login** (step 4 below).

## Connect the database (enables admin, accounts, real products)

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase/migrations/0001_init.sql`. It creates the tables, Row Level Security rules, the `media` image bucket and the four starter categories.
3. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API). Both are browser-safe. **No secret/service keys are used anywhere.**
4. Create your admin user: **Authentication → Users → Add user**, then run:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
5. Restart, open **`/admin/login`**, and add products. The sample catalogue disappears as soon as the database is connected.

Optional, for customer accounts: in Supabase → Authentication → URL Configuration, set the Site URL to your domain so confirmation and password-reset emails link back correctly.

## Deploy

Works on any Node host. On Vercel: import the repo, add the three env vars from `.env.example`, deploy.

---

## Features

**Customer (mobile-first, 320–430px tested)**
- Compact header: logo left · search, wishlist and bag (live counts) right. No hamburger menu.
- Fixed bottom navigation: Home, Shop, Wishlist, Cart, Account. Animated cobalt active state, live badges, iOS/Android safe areas.
- Homepage: campaign hero slideshow (swipe, progress indicators, pause), announcement marquee, asymmetric category bento, featured carousel, staggered new arrivals, editorial brand story with parallax, admin-scheduled promo banner, brand pillars.
- Shop: live search, category tabs, filter/sort bottom sheet (price, availability, sizes/colours), URL-synced so filtered views can be shared.
- Product page: swipeable gallery, product-specific options (sizes, colours, straps, or none), stock-aware quantity, related products, and a sticky "Add to bag" bar that docks above the bottom nav once the main button scrolls away.
- Wishlist and bag saved on the device. The bag re-prices against the live catalogue and flags unavailable or over-stock items.
- **WhatsApp checkout**: name is the only field. The site builds an itemised, URL-encoded order message with a reference (e.g. `KSL-261216-VHV6`) and opens `wa.me/2347057369433`. The bag is **not** cleared automatically; the customer chooses "I've sent it — clear my bag" or "Keep my bag".
- Account: real Supabase sign-in, registration, password reset, profile, password change, logout, wishlist synced to the account, and WhatsApp order references started on the device. Guests never need an account.

**Admin (`/admin`)**: overview counts, products (create/edit/delete/archive/publish, images, options, stock, featured/new flags, specs), categories (add/edit/hide/reorder/delete, images), homepage content (announcement, hero, promo with dates, brand story), store settings (WhatsApp numbers, delivery fee, logo, contacts, socials). Every action re-checks admin rights on the server, and the database enforces the same rules through Row Level Security.

## Project structure

```
src/app/(store)/         storefront routes (home, shop, product/[slug], cart, wishlist, account, about…)
src/app/admin/           admin routes + server actions (actions.ts)
src/components/          home/, shop/, product/, cart/, account/, admin/, layout/, ui/
src/lib/config.ts        brand constants, default settings, WhatsApp defaults
src/lib/catalog.ts       cached catalogue loader (Supabase or preview sample)
src/lib/whatsapp.ts      order message builder
src/lib/sample-data.ts   PREVIEW ONLY — not real inventory
src/store/shop.ts        persistent bag / wishlist / order references
supabase/migrations/     database schema + security policies
public/images/           brand/ (official logo), hero/, products/, categories/, editorial/
```

## Images

- The official logo is used as supplied (`public/images/brand/ksl-logo-original.png`), with trimmed transparent black/white versions alongside. It has not been redrawn.
- The temporary photos are Unsplash stock (free for commercial use), referenced by URL in `src/lib/config.ts` and `src/lib/sample-data.ts`. Replace them from the admin dashboard (uploads go to Supabase Storage), or put files in `public/images/...` and reference them as `/images/...`.
- If an image fails to load, a branded placeholder is shown instead of a broken image.

## Not included (by design)

- **Newsletter**: omitted because no email service is connected. Add one with a provider such as Resend or Mailchimp.
- **Online payments, delivery fees, discounts, reviews**: none are invented. A delivery fee can be set in Settings; otherwise delivery is confirmed on WhatsApp.
- **Privacy/Terms** pages are clearly marked drafts for KSL to review.
- **Order history in the database**: orders happen in WhatsApp, so the site only records order references on the customer's device.
