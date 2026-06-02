# snapGo tech

snapGo tech is a lightweight ecommerce catalog website built with Next.js, Supabase, and WhatsApp ordering.

The site lets customers browse products, add items to a cart, adjust quantities, and send the full order directly through WhatsApp. A simple admin panel is included for managing products, categories, images, publish status, and out-of-stock status.

## Features

- Product catalog backed by Supabase
- Category management backed by Supabase
- Admin panel at `/admin`
- Static admin login through environment variables
- Supabase Storage image uploads
- Published and draft status for products and categories
- Manual out-of-stock badge and cart blocking
- Optional discounted price display
- Cart and side-cart quantity controls
- WhatsApp order link with cart details
- Responsive storefront pages

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Redux Toolkit
- Supabase Database
- Supabase Storage

## Local Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` using `.env.example` as the starting point:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_USERNAME=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:3000
```

Admin panel:

```text
http://127.0.0.1:3000/admin
```

## Supabase

The project includes Supabase migrations under `supabase/migrations`.

The catalog uses:

- `categories`
- `products`
- `catalog-images` storage bucket

Admin API routes use the Supabase service role key on the server only. Do not expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

## Useful Commands

```bash
npm run dev
npm run build
npm run start
```

## Notes

Images uploaded from the admin panel are stored in Supabase Storage. Product and category edits are saved to Supabase and reflected on the storefront after refresh.
