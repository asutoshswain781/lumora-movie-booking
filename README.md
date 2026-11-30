# Lumora

Lumora is a responsive movie ticket booking app built with Next.js, TypeScript, Tailwind CSS, Prisma, and PostgreSQL. It includes credential sign-in, movie discovery, showtimes, seat holds, refreshments, mock card checkout, QR/PDF tickets, reviews, watchlists, and an admin dashboard.

## Run locally

1. Install Node.js 20 or later and enable pnpm with `corepack enable`.
2. Install dependencies: `pnpm install`.
3. Copy `.env.example` to `.env` and add PostgreSQL connection strings plus a private `NEXTAUTH_SECRET`.
4. Create the database schema and seed development data:

   ```bash
   pnpm exec prisma migrate dev
   pnpm prisma:seed
   ```

5. Start the app with `pnpm dev` and open [http://localhost:3000](http://localhost:3000).

In development, the seed creates `admin@lumora.dev` and `aarav@lumora.dev` with password `Admin@123`. Production seeding does not create those demo accounts.

For mock payments, enter any card number ending in `4242`; other card numbers simulate a decline. Card details are not stored.

## Deploy to Vercel with Neon

1. Create a PostgreSQL project in Neon. Copy its pooled connection string to `DATABASE_URL` and its direct (unpooled) connection string to `DIRECT_URL`.
2. Import this GitHub repository into Vercel. Keep the detected Next.js framework and the repository root as the project root.
3. Add these production environment variables in Vercel: `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
4. After Vercel assigns the project domain, set `NEXTAUTH_URL` to the full HTTPS URL, such as `https://your-project.vercel.app`.
5. Deploy the `main` branch. The Vercel production build applies Prisma migrations and seeds the movie catalog. It creates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

Use a strong, unique `ADMIN_PASSWORD` and keep all database URLs and secrets private. The checked-in demo credentials are for development only.

## Checks

- `pnpm typecheck` — TypeScript
- `pnpm lint` — ESLint
- `pnpm test` — pricing and concurrent seat-reservation tests
- `pnpm exec playwright install chromium` then `pnpm test:e2e` — guest booking and admin movie/show publishing flows

Money is stored as integer paise.
