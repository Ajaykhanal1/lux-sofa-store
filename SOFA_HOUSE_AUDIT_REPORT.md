# Final Audit Report

**Scope:** Phase 12 project-wide cleanup, security/performance audit, feature and regression testing.
**Date:** 2026-11-25
**Working tree:** Changes are uncommitted and layered on the pre-existing dirty tree from earlier phases. No unrelated UI redesign or architecture change was made.

## Summary by category

| Category | Status | Evidence / notes |
| --- | --- | --- |
| TypeScript | PASSED | `npx tsc --noEmit` in `frontend/` passes with no errors after final type fixes. |
| ESLint | PASSED | `npx eslint src -f json` in `frontend/` reports **0 errors**. 37 non-blocking warnings remain (mostly `react-hooks/exhaustive-deps`, unused variables, and image alt text). Full-repo `.eslint` JSON scratch files were removed. |
| Production build | PASSED | `npm run build` succeeds with Next.js 15.5.15 using ignored `frontend/.env.local`; 131 static pages generated, middleware compiled. |
| Backend feature/regression tests | PASSED | `php artisan test --no-ansi` against MySQL `sofa_house_test`: **15 passed, 72 assertions**. Includes the 7 new `SecurityAccessControlTest` cases. |
| PHP syntax | PASSED | `php -l` on all 36 changed/new backend PHP files: 0 failures. |
| Migrations | PASSED | Fixed the broken flash-sale foreign-key rename migration; `php artisan migrate:fresh --force --no-interaction` succeeds on `sofa_house_test`. Added index and orphan-cleanup migrations were applied to the dev DB. |
| Database integrity | NEEDS ATTENTION | No duplicate slugs/SKUs/order numbers, no orphan rows, no negative stock/totals. Existing data issues remain: **70 orders without `order_items`** and **6 active products with `price <= 0`**. Data was not modified. |
| Index/query verification | PASSED | New indexes present on products, orders, reviews, posts, etc. `EXPLAIN` confirms `orders_status_created_at_index` and `reviews_product_status_created_at_index` are used. Verified orphan tables `menus`, `product_variants`, `category_product` and `reviews.country_id` were dropped only after confirming they were unused. |
| Access control / IDOR | PASSED | Fixed public invoice IDOR, anonymous product `status` override, inactive/draft product ordering, staff flash-sale overwrite, and role mass assignment. Covered by feature tests. |
| API hardening | PASSED | Added generic API exception renderer (prevents SQL/trace leaks with `APP_DEBUG=true`), request throttles on guest orders/invoice/review/promo endpoints, bounded list limits and negative `limit`/`per_page` handling, explicit CORS allowlist while preserving credentials. |
| Frontend XSS/SEO | PASSED | Added `jsonLdScript()` escaping in `frontend/src/lib/seo.ts` and applied it to product, blog, category pages, and root layout. Fixed price-filter reset/slider ceiling behavior in shop and category pages without changing visible UI. |
| Import/scraper hygiene | PASSED | Sanitized scraped filename slugs and skipped no-price products in `ImportLuxSofaProducts`. |
| Dependency security | NEEDS ATTENTION | Audits were executed, not fixed. `npm audit --omit=dev`: **38 vulnerabilities** (1 critical, 6 high, 31 moderate) including Next.js, Tiptap, sanitize-html, PostCSS, sharp. `composer audit`: **19 advisories** affecting 8 packages, including a critical Laravel TokenGuard authentication-bypass advisory. Upgrades are not applied because they are potentially breaking and outside the minimal-change scope. |
| Auth/session hardening | NEEDS ATTENTION | Review found remaining issues not changed in this pass: `auth_token` cookie lacks `Secure`, registration does not set the cookie, checkout logout leaves the cookie, admin token is JS-readable, middleware checks cookie presence only, `sanctum.expiration` remains unset, and `APP_DEBUG=true` remains in backend `.env` (API internals are now masked). |
| Feature test coverage | PASSED | Backend feature tests cover contact, guest-order shipping/discount/payment validation, and the new security regression suite. Frontend has no unit-test runner configured; no frontend unit tests were run. |
| Responsive / dark-light UI | NOT TESTED | No browser/device run was performed. Static code review only. |
| End-to-end browser flows | NOT TESTED | No Playwright/Cypress run was executed; no E2E suite is configured. |
| Load/performance profiling | NOT TESTED | Query indexes were verified, but no load test was run. |

## Confirmed fixes applied

### Backend

- `database/migrations/2026_11_25_000001_rename_flash_sales_foreign_key.php`: broken fresh migration fixed.
- `app/Http/Controllers/API/GuestOrderController.php`: invoice access now requires owner/admin for customer orders; guest orders still require email + phone.
- `app/Http/Controllers/API/ProductController.php`: public `status` override blocked; bounded list queries; negative limits rejected.
- `app/Http/Controllers/API/OrderController.php`: bounded `per_page`, invoice role check, cancellation validation.
- `app/Services/OrderService.php`: inactive/draft products can no longer be ordered.
- `app/Http/Controllers/API/AdminUserController.php` and `app/Models/User.php`: staff cannot escalate roles; `role` removed from mass-assignment fillable list and role writes are explicit.
- `app/Http/Controllers/API/AuthController.php`: password reset codes are consumed after successful reset, preventing replay.
- `bootstrap/app.php`: generic JSON error response for API exceptions; details are reported, not returned.
- `routes/api.php`: throttles added on guest orders, invoices, reviews, and promo validation.
- `config/cors.php`: wildcard origins replaced with explicit allowlist/patterns.
- `app/Console/Commands/ImportLuxSofaProducts.php`: sanitized filename slug; no-price products skipped.
- `app/Observers/RevalidateObserver.php`: blocking HTTP revalidation moved to `DB::afterCommit` to avoid transaction stalls/lock contention.
- `tests/Feature/SecurityAccessControlTest.php`: added regression coverage for the fixed access-control issues.
- Added migrations:
  - `2027_01_01_000005_add_missing_query_indexes.php`
  - `2027_01_01_000006_drop_orphan_tables.php`

### Frontend

- `src/lib/seo.ts`: `jsonLdScript()` escapes JSON-LD; applied on product, blog, category pages, and root layout.
- `src/app/(main)/shop/shop-content.tsx` and `src/app/(main)/category/[...slug]/category-content.tsx`: slider maximum is no longer treated as an active `max_price` filter; reset no longer silently reapplies the filter.
- Type cleanup for product/category/shop/category pages and several admin pages; removed unused `any` usages where touched.
- ESLint errors cleared from `src/`; remaining findings are warnings only.

## Commands actually executed

```bash
# frontend
npx tsc --noEmit
npx eslint src -f json
npm run build
npm audit --omit=dev

# backend (DB overridden to sofa_house_test because pdo_sqlite is unavailable locally)
DB_CONNECTION=mysql DB_HOST=127.0.0.1 DB_PORT=3309 DB_DATABASE=sofa_house_test \
DB_USERNAME=root php artisan test --no-ansi
php -l <all changed/new backend PHP files>
composer audit --no-interaction
php artisan migrate:fresh --force --no-interaction
```

DB password was read from ignored `backend/.env` and was not printed.

## Remaining risks and not-tested items

1. Dependency advisories remain open; upgrades need a dedicated compatibility pass. The Laravel advisory includes a critical authentication bypass, so upgrading Laravel should be prioritized.
2. Auth cookie/session hardening listed above was reported but not changed; changing it could affect login flows and needs feature testing.
3. `APP_DEBUG=true` remains configured. API responses are masked, but other Laravel debug surfaces should be reviewed before production deployment.
4. Existing data quality issues (70 orders without items, 6 zero-price active products) require a business decision; they were not altered.
5. Responsive layout, dark/light theme, browser E2E flows, and load testing were not executed and are reported as `NOT TESTED`, not as passes.
6. Duplicate shop/category UI code and some unused exports/files/dependencies were left in place deliberately to avoid UI redesign or unrelated churn.
