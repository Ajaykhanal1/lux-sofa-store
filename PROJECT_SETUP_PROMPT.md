# PROJECT SETUP PROMPT — LUX SOFA

Copy everything below into OpenCode (or point a new session at this file) when you
want a fresh clone that runs like the live shop.

---

## ROLE

You are a senior full-stack engineer. Your job: take a fresh clone of the Lux Sofa
shop to a **fully working state** — database, images, API, storefront, admin panel,
tests and a clean git history — without redesigning anything.

## TARGET

- Repo: `https://github.com/Ajaykhanal1/lux-sofa-store` (branch `main`)
- Stack: Laravel 13 API (`backend/`), Next.js 15 storefront + admin (`frontend/`), MySQL 8
- The repository already contains the shop data (`sofa_house.sql`) and every shop image
  (`backend/storage/app/public/uploads`). Your job is to make them **run**, not to re-create them.

## STEP 0 — Requirements check

```bash
php -v            # 8.3+ (8.5 recommended), needs pdo_mysql
composer -V
node -v           # 20+
mysql --version   # optional, the setup script talks to MySQL over PDO
```

If `pdo_mysql` is missing: enable it in `php.ini` (`extension=pdo_mysql`).
If `pdo_sqlite` is missing, the test suite cannot use its default in-memory SQLite —
see STEP 6.

## STEP 1 — Clone

```bash
git clone https://github.com/Ajaykhanal1/lux-sofa-store.git
cd lux-sofa-store
```

## STEP 2 — Configure (before the first run)

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env`:

| key | value |
| --- | --- |
| `APP_URL` | the host+port the API will run on, e.g. `http://localhost:8000` |
| `DB_HOST` / `DB_PORT` | your MySQL (default `127.0.0.1:3306`) |
| `DB_DATABASE` | `sofa_house` |
| `DB_USERNAME` / `DB_PASSWORD` | your MySQL login (empty password is fine) |
| `CORS_ALLOWED_ORIGINS` | the storefront origin, e.g. `http://localhost:3000` |

Edit `frontend/.env.local`:

| key | value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | the API origin, e.g. `http://localhost:8000` |
| `NEXT_PUBLIC_SITE_URL` | the storefront origin, e.g. `http://localhost:3000` |

`APP_KEY` stays empty — the setup script generates it.

## STEP 3 — Setup (one command)

```bash
php backend/scripts/setup.php
```

It runs, in order: `composer install` → create `backend/.env` from the example if missing
→ `key:generate` → create the MySQL database → import `sofa_house.sql` → `migrate --force`
→ `php artisan storage:link` (links `backend/public/storage` to
`backend/storage/app/public`, which is where the images live) → `npm install` in the root
and in `frontend/`.

It is safe to run again: it only fills in what is missing and keeps a database that
already holds products. If it cannot reach MySQL it prints the exact `DB_*` values it
tried — fix them in `backend/.env` and run it again.

## STEP 4 — Run

```bash
npm run dev
```

- Storefront: <http://localhost:3000>
- Admin panel: <http://localhost:3000/superadmin> — `admin@luxsofa.com` / `admin@123`
- API: <http://localhost:8000/api> (health: `/up`)

## STEP 5 — Verify before you call it done

```bash
# API returns the real catalogue with working image URLs
curl "http://localhost:8000/api/products?limit=3"
curl -o /dev/null -w "%{http_code}\n" "http://localhost:8000/storage/uploads/media/2026/11/modern-muda-corner-sofa-set-0.webp"

# storefront pages
for p in / /shop /categories /blog /flash-sale /cart "/products/modern-muda-corner-sofa-set"; do
  curl -o /dev/null -w "$p %{http_code}\n" "http://localhost:3000$p"
done

# admin + order flow
curl -X POST http://localhost:8000/api/admin/login -H "Content-Type: application/json" \
  -d '{"email":"admin@luxsofa.com","password":"admin@123"}'
```

Also open one product page and confirm the picture renders (the Next.js image optimizer
must reach the API: `<API>/_next/image?url=...` returns 200).

## STEP 6 — Tests

```bash
cd backend && php artisan test      # needs pdo_sqlite; without it use a MySQL test db:
DB_CONNECTION=mysql DB_HOST=127.0.0.1 DB_PORT=3306 DB_DATABASE=sofa_house_test \
DB_USERNAME=root DB_PASSWORD= php artisan test
cd ../frontend && npx tsc --noEmit && npm run build
```

## STEP 7 — Keep the repo in sync

- Shop data lives in `sofa_house.sql`. After changing data in the admin panel, refresh it
  and commit it: `php backend/scripts/export-db.php` (needs the MySQL client tools).
  Runtime tables (sessions, cache, jobs, login tokens) are exported without rows.
- Never commit `backend/.env` or `frontend/.env.local`; the `.env.example` files are
  committed and must stay in the repo.
- The images are committed on purpose — a clone must show the same catalogue. Keep
  `backend/storage/app/public/uploads` tracked and `backend/public/storage` untracked
  (it is a link created by `setup.php`).
- Commit in small steps with clear messages, push to `main`.

## RULES

1. **Do not redesign the UI, rename routes, or "modernise" anything.** The goal is a
   working clone, not a new version.
2. **Do not delete or reset shop data.** Products, orders, customers and the media
   library are the business. If something is wrong, fix it the smallest way and report it.
3. Never change prices, stock or order history to make a test pass.
4. Report what you changed, what you skipped and every risk the user must know.

## KNOWN GOTCHAS (they are not bugs in your setup)

| symptom | cause | fix |
| --- | --- | --- |
| `could not find driver` in tests | no `pdo_sqlite` on this machine | run the tests against a MySQL test database (STEP 6) |
| storefront shows no products | the API is not running or `NEXT_PUBLIC_API_URL` is wrong | start the API, check `frontend/.env.local` |
| pictures are broken | the API and storefront disagree about the host | keep `APP_URL`, `NEXT_PUBLIC_API_URL` and the ports in sync |
| port already in use | another project on this machine owns 8000/3000 | use other ports (e.g. 8100/3100) and update `.env`, `.env.local` and the `dev` script in the root `package.json` |
| `next/image` refuses a host | `frontend/next.config.ts` only allows `localhost`, `127.0.0.1` and a few known hosts | add the host to `remotePatterns` |
| image rows point at another server | the database still stores the original import URLs | the API already serves the local copy; normalise the rows only if you are asked to |

## DONE MEANS

`php backend/scripts/setup.php` + `npm run dev` from a clean clone gives a storefront
with the full catalogue, working product pictures, a working admin panel, a working
cart/checkout and invoice, the test suite green, and nothing uncommitted in git.
