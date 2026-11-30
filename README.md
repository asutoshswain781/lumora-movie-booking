# Lumora

Lumora is a responsive movie ticket booking app built with Next.js, TypeScript, Tailwind CSS, Prisma, and SQLite. It includes credential sign-in, movie discovery, showtimes, seat holds, refreshments, mock card checkout, QR/PDF tickets, reviews, watchlists, and an admin dashboard.

## Run locally

1. Install Node.js 20 or later.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and set a private `NEXTAUTH_SECRET`.
4. Create the local database and seed demo data:

   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. Start the app: `npm run dev`
6. Open [http://localhost:3000](http://localhost:3000).

Demo admin: `admin@lumora.dev` / `Admin@123`  
Demo user: `aarav@lumora.dev` / `Admin@123`

For mock payments, enter any card number ending in `4242`; other card numbers simulate a decline. Card details are not stored.

## Checks

- `npm run typecheck` — TypeScript
- `npm run lint` — ESLint
- `npm test` — pricing and concurrent seat-reservation tests
- `npx playwright install chromium` then `npm run test:e2e` — guest booking and admin movie/show publishing flows

Money is stored as integer paise. The SQLite schema can be moved to PostgreSQL by changing the Prisma datasource provider and database URL.
