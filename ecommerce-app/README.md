# Aperture & Co.

A full-stack e-commerce demo store (analog film photography gear) built to
learn full-stack development and "vibe coding" — describing what you want
and iterating with an AI coding assistant.

**Stack:** Next.js 14 (App Router, TypeScript) for both frontend and API
routes · Prisma + SQLite for the database · NextAuth (credentials provider)
for login/sessions · Tailwind CSS for styling.

This one framework covers frontend, backend, and auth, so there's a single
`npm run dev` to remember and no CORS setup between separate servers —
good for learning the full stack without extra plumbing.

## 1. Prerequisites

- [Node.js](https://nodejs.org) 18 or later installed on your machine
- A terminal (VS Code's built-in terminal is fine)

## 2. Setup

```bash
# unzip the project, then from inside the folder:
npm install

# copy the example env file
cp .env.example .env
```

Open `.env` and replace `NEXTAUTH_SECRET` with a random string. You can
generate one with:

```bash
openssl rand -base64 32
```

(No `openssl`? Any random 32+ character string works for local development.)

## 3. Create the database

```bash
npx prisma migrate dev --name init
npm run seed
```

The first command creates `prisma/dev.db` (a local SQLite file) and the
tables. The second fills it with 9 sample products.

## 4. Run it

```bash
npm run dev
```

Visit **http://localhost:3000**. Click "Register" to create an account
(passwords are hashed with bcrypt before they're stored), add items to your
cart, and check out to see an order land in `/orders`.

## Project structure

```
prisma/schema.prisma      Database models: User, Product, Order, OrderItem
prisma/seed.ts             Sample product data
src/lib/auth.ts            NextAuth config (credentials login)
src/lib/prisma.ts          Shared database client
src/app/api/               Backend: register, checkout, NextAuth routes
src/app/                   Frontend pages (home, product, cart, checkout,
                            login, register, orders)
src/components/            Navbar, ProductCard, cart state (CartContext)
```

Cart contents live in the browser (`localStorage`) via `CartContext.tsx` —
no login needed to browse and add to cart, only to check out. Orders are
real database rows created by `POST /api/checkout`.

## How the login system works

1. `register/page.tsx` posts a name/email/password to `POST /api/register`.
2. That route hashes the password with **bcrypt** and stores a `User` row.
3. `login/page.tsx` calls NextAuth's `signIn("credentials", ...)`, which runs
   `authorize()` in `src/lib/auth.ts` — it looks up the user and compares
   the hashed password.
4. On success, NextAuth issues a JWT session cookie. `getServerSession()`
   (used in `/orders` and `/api/checkout`) reads that cookie server-side to
   know who's logged in.

## Keep vibe coding — ideas for your next prompts

Once this is running, try describing these to your AI assistant one at a
time and see what changes:

- "Add a search bar and category filter to the home page."
- "Add product reviews — a star rating and comment, tied to a logged-in user."
- "Add a wishlist / save-for-later feature."
- "Add pagination to the product catalog."
- "Add an admin-only page to add and edit products."
- "Replace the mock checkout with real Stripe test-mode payments."
- "Add email verification when a user registers."
- "Switch the database from SQLite to Postgres for deployment."
- "Deploy this to Vercel."

## A note on this environment

This project was generated in a sandbox without internet access, so it
hasn't been run or tested here — you'll do the first real `npm install`
and `npm run dev` yourself. If something doesn't compile, paste the exact
error back to your assistant; that's a normal, expected part of the loop.

For ongoing "vibe coding" work like this — where the assistant needs to
actually run commands, install packages, and see real errors — a tool
that can execute code directly in your project folder will get you moving
faster than pasting files back and forth in chat.
