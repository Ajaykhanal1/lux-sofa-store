# Lux Sofa

Storefront (Next.js 15) + API (Laravel 13) for the Lux Sofa shop.
The repository ships the shop data and the product images, so a fresh clone
shows the same catalogue as the running shop.

## Requirements

| tool | version |
| --- | --- |
| PHP | 8.3+ (8.5 recommended) with `pdo_mysql` |
| Composer | 2.x |
| Node.js | 20+ (npm 10+) |
| MySQL | 8.0 / MariaDB 10.6+ |

## Quick start

```bash
git clone <this-repo-url>
cd <repo-folder>
php backend/scripts/setup.php     # dependencies, .env, app key, database + shop data, storage link
npm run dev                       # API :8000 + storefront :3000
```

- Storefront: <http://localhost:3000>
- Admin panel: <http://localhost:3000/superadmin> - `admin@luxsofa.com` / `admin@123`
- API: <http://localhost:8000/api> (health: `/up`)

`setup.php` is safe to run again: it only fills in what is missing. It reads
`backend/.env` for the MySQL settings, so change them there first if your
server uses another port or database name.

## Manual equivalent

```bash
cd backend && composer install && cp .env.example .env && php artisan key:generate
cd backend && php artisan migrate --force && php artisan storage:link
mysql -u root -p -e "CREATE DATABASE sofa_house" && mysql -u root -p sofa_house < sofa_house.sql
cd .. && npm install && npm install --prefix frontend && npm run dev
```

## Where the data lives

| file | content |
| --- | --- |
| `sofa_house.sql` | MySQL dump of the shop: products, categories, orders, customers, reviews, settings, media library |
| `backend/storage/app/public/uploads` | every image of the shop, served at `/storage/...` by the API |
| `backend/.env` | your local configuration, copied from `backend/.env.example` |
| `frontend/.env.local` | your local storefront configuration, copied from `frontend/.env.example` |

The images and the dump are committed, so a clone already contains the live
shop. The API always returns image URLs that point at the host it was called
on and prefers the local copy of a file, so the catalogue works offline and
after a move to another machine or port.

## Changing the ports

The default ports are 8000 (API) and 3000 (storefront). If they are taken:

```bash
# root package.json -> "dev" script
"cd backend && php artisan serve --host=127.0.0.1 --port=8100"
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8100
NEXT_PUBLIC_SITE_URL=http://localhost:3100
```

## Refreshing the database dump

After changing shop data, write the new dump back into the repository:

```bash
php backend/scripts/export-db.php     # needs the MySQL client tools (mysqldump)
```

Runtime tables (sessions, cache, queued jobs, login tokens) are exported
without their rows.

## Tests

```bash
cd backend && php artisan test          # 15 feature tests
cd frontend && npx tsc --noEmit && npm run build
```

## Project layout

```
backend/    Laravel 13 API (app/, routes/, database/, scripts/)
frontend/   Next.js 15 storefront + admin panel (src/app, src/components)
```
