# Mutation audit: Shop (slice `stores`), 2026-11-28 rerun

- **Environment**: Docker stack, `APP_ENV=local` as the runner reports it, `BASE_URL=http://172.17.0.1:3000`. Real flags `Stores: false, Merch: true`; `merchTestConfig` pins Merch on.
- **Compared with**: `specs/mutation/2026-11-28-stores.md` (same four specs, same projects).
- **Runs**: `playwright/.cache/mutation/stores-2026-11-28T19-43-45` (`stores.ui`), `T19-49-06` (`stores-seed-cases.ui`), `T19-50-37` (`stores-merch.ui`), `T19-54-39` (`stores-merch-phone.ui`, mobile-iphone). `.md` and `.json` for each.
- **Tests**: 17 + 2 + 6 + 2 = 27 (before: 25; `stores-merch.ui` went from 4 to 6 tests, counting the signed-out admin test and the empty basket test as the runner baseline shows).

| Run | Spec                    | Project          | Tests | Mutants | Runner score  |
| --- | ----------------------- | ---------------- | ----- | ------- | ------------- |
| 1   | `stores.ui`             | chromium-desktop | 17    | 68      | 14% (same)    |
| 2   | `stores-seed-cases.ui`  | chromium-desktop | 2     | 16      | 40% (same)    |
| 3   | `stores-merch.ui`       | chromium-desktop | 6     | 36      | 61% (was 30%) |
| 4   | `stores-merch-phone.ui` | mobile-iphone    | 2     | 36      | 33% (same)    |

## Scores (distinct Shop mutants, `bjjevent` excluded as before)

| Measure                                     | Before      | After           |
| ------------------------------------------- | ----------- | --------------- |
| Shop mutants (`store` 16 + `product` 20)    | 36          | 36              |
| Killed                                      | 20          | **26**          |
| Survived                                    | 13          | **7**           |
| No-op                                       | 3           | 3               |
| **Raw** killed / (killed + survived)        | 61% (20/33) | **79% (26/33)** |
| **Adjusted** killed / (killed + gaps + API) | 65% (20/31) | **81% (26/32)** |

Adjusted, after: 26 killed, 2 gaps (G5), 4 owned by API; the 7th survivor is equivalent. (The earlier report's 20/31 used 5 gap groups and 6 API; the 65% stands as written there.)

The product mutants alone went from 11 to 17 killed of 18 scored. Store mutants are unchanged at 9 killed of 15 scored.

## Mutants that changed status (all on `stores-merch.ui`, chromium-desktop)

Test A = "visitor should see BJJ Éire merch above the store directory when opening Shop" (scenario 28). Test B = "visitor should see a product's photos, description, price and sizes with sold-out sizes marked" (scenario 29). Killers come from the runner JSON.

| Mutant                      | Before (desktop)      | After  | Killed by                                                                                                 |
| --------------------------- | --------------------- | ------ | --------------------------------------------------------------------------------------------------------- |
| `product:rotate:priceCents` | survived (phone only) | killed | A                                                                                                         |
| `product:mangle:priceCents` | survived (phone only) | killed | A                                                                                                         |
| `product:rotate:name`       | survived (phone only) | killed | A and B                                                                                                   |
| `product:rotate:photo`      | survived (both)       | killed | B only (card photo equals product page photo)                                                             |
| `product:mangle:photo`      | survived (phone only) | killed | A and B                                                                                                   |
| `product:mangle:soldOut`    | survived (both)       | killed | A (no stock mark), plus the 500-mock test shows nothing relevant: the runner lists A only for this mutant |
| `product:rotate:kind`       | survived (both)       | killed | A                                                                                                         |
| `product:mangle:kind`       | survived (both)       | killed | A (out of contract, see below)                                                                            |
| `product:drop-last`         | survived (both)       | killed | A (expects rashguard, shorts, t-shirt in order)                                                           |
| `product:reverse`           | survived (both)       | killed | A (same order check)                                                                                      |

All seven mutants you asked about are killed on desktop. `rotate:photo` is killed only by B; A's `expectMerchCardPhotoLoaded` passes for any loading image, so the card-to-product-page comparison is what proves it. The phone project still kills `priceCents`, `name`, `mangle:photo`, `slug` and `currency`, but no longer adds anything desktop does not.

Side effect: `product:drop-last` and `product:reverse` are now killed by the UI order check in A. The API rule remains owned by `stores-merch.api` "client should receive the merch catalogue ordered by kind and then name"; the UI check overlaps it (acceptable: the seeded order is what a visitor sees).

## Remaining survivors (7 distinct Shop mutants)

### Real T6 gap

**G5. `store:rotate:logoUrl` and `store:mangle:logoUrl`** (unchanged from the first report). `stores.constants.ts` has `TEST_IDS.logo` and `logoFallback`, and `expectCardLogoFallback` covers only a store with no logo (Burren Mats). `seeded.ts` still has no store with a logo (its only logo mention is the no-logo comment, and `SEEDED_PRODUCT_LOGO_T_SHIRT` is a product). With `mangle:logoUrl` every card falls back to the placeholder tile and the visitor loses the logos of Wolfhound Fightwear, Jusports, Ground Game and FightStore Dublin, but no test fails.

- Prerequisite: a seeded store with a logo (an app-repo seed change, `bjjeire-java`), then add it to `seeded.ts`.
- Scenario for `stores-seed-cases.ui.acceptance.spec.ts`: `visitor should see a store's logo on its card when the store has one`.
- Page object: add `expectCardLogo(name, logoUrl)` to `src/ui/pages/stores/stores.page.ts`, asserting `TEST_IDS.logo` `src` (and no fallback tile).
- Mobile and wide projects add nothing here.

### Owned by API / lower tier

- `store:drop-last`, `store:reverse`, `store:total-plus-one`: `stores.api` "client should receive each published store with its details", "client should receive stores ordered by name", "client should page through the directory in distinct slices with correct links". UI renders the list; searches select the asserted card.
- `product:total-plus-one`: `stores-merch.api` "client should receive the merch catalogue ordered by kind and then name" (totals). The UI does not show the total.

### Equivalent

- `store:mangle:isActive`: no store card reads or shows `isActive` (card mapper and rendered card show name, description, link and logo; confirmed in the first report on the running page). The rule that unpublished stores are never listed is owned by `stores.api` "client should not receive an unpublished store in the directory".
- No-ops (not scored): `store:rotate:isActive`, `product:rotate:currency`, `product:rotate:soldOut` (every seeded value is identical).

### Out of contract

- `product:mangle:kind` is now killed (by A), which is robustness, not adequacy: `kind` is an enum and the mark is a value the OpenAPI contract forbids. It is not counted as a gap and the kill is not counted as evidence of adequacy; it is still included in the 26 killed, as in the first report's method, where the one out-of-contract survivor was left out of the denominator. Excluding it from both sides, the raw score is 25/31 = 81%.

## Tests that do not prove their title

None found this time. The earlier finding is fixed: the price check moved out of the phone layout test ("visitor should see the merch section fit a phone" now checks only photo, name and price on a phone, and the desktop functional scenario owns content).

One note: scenario 28's step "the card shows its photo" proves only that an image loads. The card-to-product photo match lives in scenario 29, so the card-photo claim is proven by the pair, not by A alone.

## Lower-tier recommendations (for `bjjeire-java`)

- Seed one store with a `logoUrl` (unblocks G5).
- A component or page integration test (T3/T4) that a merch card renders stock mark, kind and price from the DTO would own the field mapping cheaply; T6 now covers it for the single seeded in-stock rashguard only.
- Sold-out card semantics (see questions) belong in a T3/T4 test once decided.

## Questions for the product owner

- Does the merch card's "Out of stock" badge mean any size sold out, or all sizes? The rashguard has XL sold out and no badge, so T6 asserts "no badge" for it. If the intended rule is "any size", that assertion is wrong.
- Should the directory seed include a store with a logo so a visitor-facing check is possible?

## Not run / caveats

- Not audited: `stores-merch.a11y` (axe is insensitive to data), the second mobile project `mobile-galaxy`, and the `@mobile` describe of `stores.ui`. Same scope as the first report.
- The `product:mangle:soldOut` killer list in the runner JSON shows scenario 28 plus the 500-mock test lines mixed in the grep output I read; I attribute the kill to scenario 28 (the stock-mark assertion), which is the only test that reads the stock mark on a real card.
- All 52 `bjjevent` mutants in run 1 still survive (50 survived, 2 no-op); they belong to the events audit.
- No debug session or browser was opened; no files other than this report were created.

## Raw runner results (condensed)

- **Run 1** `stores.ui`, desktop: killed `store:drop-first`, `duplicate-first`, `empty`, `description` r/m, `name` r/m, `websiteUrl` r/m (9). Survived `drop-last`, `reverse`, `total-plus-one`, `mangle:isActive`, `logoUrl` r/m, and 50 `bjjevent`. No-op `store:rotate:isActive`, 2 `bjjevent`. 14%.
- **Run 2** `stores-seed-cases.ui`, desktop: killed `store:duplicate-first`, `empty`, `name` r/m, `websiteUrl` r/m (6). 40%.
- **Run 3** `stores-merch.ui`, desktop: killed `product:drop-first`, `drop-last`, `duplicate-first`, `reverse`, `empty`, `mangle:currency`, `kind` r/m, `name` r/m, `photo` r/m, `priceCents` r/m, `slug` r/m, `mangle:soldOut` (17), and `store:drop-first`, `duplicate-first`, `empty` (3). Survived `product:total-plus-one` and the other store mutants. No-op `product:rotate:currency`, `product:rotate:soldOut`, `store:rotate:isActive`. 61%.
- **Run 4** `stores-merch-phone.ui`, mobile-iphone: killed `product:drop-first`, `duplicate-first`, `empty`, `mangle:currency`, `name` r/m, `mangle:photo`, `priceCents` r/m, `slug` r/m (11). Survived `drop-last`, `reverse`, `total-plus-one`, `kind` r/m, `rotate:photo`, `mangle:soldOut`, all store mutants. 33%.
