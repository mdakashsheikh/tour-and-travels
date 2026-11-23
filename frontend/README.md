# Tour & Travels frontend

Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind CSS 4.

## Run locally

1. Start the backend on port 5000 (`cd ../backend && npm run dev`).
   Its `.env` must have `FRONTEND_URL="http://localhost:3000"` and the
   `SSL_*_FRONTEND_URL` values pointing at `http://localhost:3000/payment/...`.
2. `cp .env.example .env.local`
3. `npm install && npm run dev`, then open http://localhost:3000

## How it talks to the backend

- Browser calls go to `/api/v1/*` on the Next server, which rewrites them to
  `BACKEND_URL` (see `next.config.ts`). This keeps the backend's auth cookies
  same-origin.
- The access token lives in memory only. On page load the app calls
  `POST /auth/refresh-token` (httpOnly cookie) to restore the session, and it
  retries once with a fresh token when a request fails with a JWT error.
- Public pages (home, tours, destinations) fetch on the server with
  `"use cache"` and a `minutes` cache lifetime.

## Pages

| Route | What it does |
| --- | --- |
| `/` | Hero search, destinations, latest tours |
| `/tours` | Search, filter by division and type, sort, paginate |
| `/tours/[slug]` | Tour details, gallery, booking with SSLCommerz |
| `/divisions` | All destinations |
| `/login`, `/register`, `/verify` | Email + password auth with OTP, Google login |
| `/forgot-password`, `/reset-password` | Password reset by email link |
| `/profile` | Edit name, phone, address; change or set password |
| `/payment/success`, `/fail`, `/cancel` | Result pages after SSLCommerz |
