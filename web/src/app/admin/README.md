# Administrator API integration

The Next.js `/admin` area obtains a Supabase Auth session and sends its access token to Express. Roles and active museum memberships come from `GET /api/v1/me` on entry, reload and window focus. An expired token is refreshed once after a 401 response. A denied request clears the scoped administrator cache and handles authentication/permission state cleanly.

The approved local backend origin is `http://localhost:3000`, configured through `NEXT_PUBLIC_API_URL` in the existing `web/.env`. The existing browser Supabase client uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Configuration values and credentials must refer to the same Supabase project as Express.

Use a different port for Next.js, such as 3001, while Express occupies 3000. The backend CORS allowlist must permit that frontend origin. Run the repository development script only with the permission required by the workspace instructions.

## Connected operations

- Initialize session & permissions via `GET /api/v1/me` and `GET /api/v1/admin/museums`. Accounts managing more than one museum select a museum before loading museum-scoped data; accounts with one museum enter Overview directly.
- Overview (`Tổng quan`) reads `GET /api/v1/admin/museums/:museumId/stats` for ticket counts, server-computed VND totals, daily series, and pending shop orders. Report (`Thống kê`) reads `/stats/report` for ticket sales by type and delivered shop revenue by completion date. The shop revenue KPI uses the merchandise subtotal and the detail table displays shipping separately.
- Create museums as `super_admin` and edit museum details and publication status.
- List, create and update museum artifacts, souvenir products (table view with search, out-of-stock filter, and `duplicate_sku` field feedback), and ticket types (with separate `PATCH /api/v1/admin/ticket-types/:id` availability toggles).
- Load gate ticket orders filtered by `visit_date` (defaulting to today in `Asia/Ho_Chi_Minh`) and shop orders paginated with status filtering (defaulting to `confirmed` / `Chờ giao`), fetching individual order details on demand.
- Redeem entry codes through Express (`POST /api/v1/admin/ticket-orders/redeem`), cancel eligible orders with explicit confirmation, and advance shop fulfillment through `confirmed`, `shipped`, and `completed`.
- List museum media with target names via `GET /api/v1/admin/media` (`museum_id`, `entity_type`, `entity_id`, pagination), upload media with multipart form data, update ordering/primary status, and delete assets.

Order totals, line prices and invoice identifiers are displayed from server responses. The interface never supplies payment state, user identity, order totals or invoice fields in a mutation.

## Verification

From `web/`, run the focused checks:

```powershell
npx tsc --noEmit
npx eslint src/app/admin src/lib/api/types.ts
npx vitest run src/tests/lib/admin-utils.test.ts src/tests/lib/admin-api.test.ts src/tests/components/admin-portal.test.tsx
npm test
npm run build
```

Live verification requires a running Express service and an existing account with backend-granted administrator membership.

The delivered shop report is disabled by default. To enable it, apply backend migration `0002_shop_order_completed_at.sql` to the target database, set `SHOP_DELIVERY_REPORT_ENABLED=true` in the Express environment, and restart Express. Completed orders without a recorded delivery date are counted separately in that report.
