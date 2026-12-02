# Mutation audit addendum: Accounts Orders (slice `accounts`), 2026-12-02

- **Environment**: Docker stack, `APP_ENV=local` as the runner reports it, `BASE_URL=http://172.17.0.1:3000`, all flags on, US4 live.
- **Spec**: `tests/features/accounts/accounts-orders.ui.acceptance.spec.ts`. **Project**: `chromium-desktop`. **Tests**: 8 (baseline green).
- **Raw table**: `playwright/.cache/mutation/accounts-2026-12-02T04-57-35.{md,json}`.
- **Score**: 20 mutants, 3 killed, 15 survived, 2 no-op. **Raw 3 / 18 = 17%.** Adjusted: n/a. None of the 18 scored mutants touches account or order data (see below), so there is no account-scope score for US4.
- This addendum does not replace `specs/mutation/2026-12-01-accounts.md`. That report's other four specs are unchanged and were not rerun.

## Does the runner now support the account and order routes?

No. `src/ui/mocks/mutation.mock.ts` is unchanged:

- `LIST_PATH = ^/api/v1/([a-z]+)$` matches one lowercase segment only. `/api/v1/account/me`, `/api/v1/account/orders`, `/api/v1/account/orders/{id}` and `/api/v1/account/me/competitions` never match the route predicate.
- `isListBody` accepts only `{ data: [], pagination: {} }`. A single-object body such as `account/me` or one order would be passed through even if the path matched.

So scenarios 22-25 are **unmeasured**. The order number, date, items, total, delivery, status and address, the checkout prefill of name and email, and the not-in-account email all come from those routes. Whether the assertions catch wrong data is unknown. This is a runner limit, not a verdict on the tests.

## What the runner did mutate

Only `product`, the shop list that the checkout test uses as setup (add the rashguard to the basket by slug).

- Killed (3): `product:drop-first`, `product:empty`, `product:mangle:slug`. The product page cannot be found, so the basket step fails.
- No-op (2): `product:rotate:currency`, `product:rotate:soldOut`.
- Survived (15): `drop-last`, `duplicate-first`, `reverse`, `total-plus-one`, and rotate or mangle on `currency`, `kind`, `name`, `photo`, `priceCents`, `slug` (rotate), `soldOut`.

Triage of the 15: the order scenarios read the order's own lines (`productName`, `sizeId`, `quantity`, prices), never the product list. The checkout scenario asserts name, locked email and the kept-in-account text, never the basket line's price, name or photo. These are therefore **not account gaps**. I did not open the rendered basket or checkout summary with `PW_MUTANT` set, so I do not claim they are equivalent. They belong to the stores slice (gap G1 in `specs/mutation/2026-11-28-stores.md`). Scenario titles name no product display, so no test fails to prove its title.

## Gaps

None measurable. No T6 gap is claimed, and none is excluded, for scenarios 22-25.

## Lower-tier recommendations (`bjjeire-java`, not scenarios here)

- API test that an order's `total` equals items plus delivery, and that `lines[].quantity` and `unitPrice` roll up to the items total. The UI only renders these values (scenario 24 asserts €45.00 + €6.50 = €51.50 against seeded numbers).
- API test that `GET /account/orders/{id}` for another account's order returns the not-in-account problem, with no order body (what scenario 25 relies on).

## Runner change needed

Owner: the user, not this agent.

File `src/ui/mocks/mutation.mock.ts`:

1. `LIST_PATH` and the route predicate in `installResponseMutation`: match any path below `API_BASE_PATH` (for example `^/api/v1/([a-z0-9-]+(?:/[a-z0-9-]+)*)$`), keep `NOT_LISTS` (`featureflag`, `local-sign-in*`, `donate/*`, `openapi`). Normalise ids to a resource key (`account/orders/{id}`, with a uuid or `BJE-` segment replaced), so one mutant covers every order.
2. `isListBody` and a new `isObjectBody`: handle single-object bodies.
   - `/account/me`: one record (name, competitor details, academy, medals).
   - `/account/orders/{id}`: one record with `lines[]` (productName, sizeId, quantity, prices), amounts, delivery, address, status, number, placedOn.
   - `/account/orders` and `/account/me/competitions`: list bodies; their shape must be confirmed (may be `{data, pagination}` or a bare array, so also accept a bare array).
3. `applyMutant`: for object bodies, apply only `mangle` and a new `drop-field` (set to null or omit; `rotate` has no neighbour), through `readPath` and `writePath` over the object itself. For nested arrays of records (`lines[]`) walk with the `fieldPaths` convention (array leaves lose their first element today, so add `lines.productName` style paths for arrays of objects).
4. `fieldPaths` and the `observed` report: record object-body fields as well, so the runner enumerates them.
5. `parseMutant`: resource keys now contain `/`. The `:` split still works, but keep `{id}` out of the key.

File `scripts/mutation-audit.mjs`: no structural operators for object resources (`STRUCTURAL` applies only to resources observed as lists), so the report does not fill with meaningless `drop-first` mutants. Optionally let `--spec` accept several files (or a glob) so a feature runs in one audit instead of five.

After that, rerun all accounts UI specs and write `specs/mutation/<date>-accounts.md`.

## Questions for the product owner

None new from this run.

## Raw runner table

```
baseline: tests/features/accounts/accounts-orders.ui.acceptance.spec.ts on chromium-desktop (APP_ENV=local)
8 tests · resources: product · 20 mutants
[1/20] killed   product:drop-first  (1 failed)
[2/20] survived product:drop-last
[3/20] survived product:duplicate-first
[4/20] survived product:reverse
[5/20] killed   product:empty  (1 failed)
[6/20] survived product:total-plus-one
[7/20] no-op    product:rotate:currency
[8/20] survived product:mangle:currency
[9/20] survived product:rotate:kind
[10/20] survived product:mangle:kind
[11/20] survived product:rotate:name
[12/20] survived product:mangle:name
[13/20] survived product:rotate:photo
[14/20] survived product:mangle:photo
[15/20] survived product:rotate:priceCents
[16/20] survived product:mangle:priceCents
[17/20] survived product:rotate:slug
[18/20] killed   product:mangle:slug  (1 failed)
[19/20] no-op    product:rotate:soldOut
[20/20] survived product:mangle:soldOut
score 17% · 15 survived
```
