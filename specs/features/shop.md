# Acceptance spec: Shop

**App spec**: `bjjeire-java/specs/features/shop.md` (design record: `bjjeire-java/specs/003-bjjeire-merch-shop/spec.md`)
**Requirements**: `bjjeire/requirements` · epic `&4` (directory, `#4001`–`#4007`) · merch epic (`#6001`–`#6028`, provisional; listed as their slices ship)
**Slice**: `tests/features/stores/` · `src/ui/pages/stores/` · `src/api/features/stores/`
**Agent seed**: `tests/agents/seed.spec.ts` (project `agent-seed`: signed in, flags pinned on, shell mounted)
**Seeded**: `tests/features/stores/seeded.ts`
**Status**: living · **Store directory withdrawn by app spec 006 (2026-12-03)**: Shop now shows BJJ Éire merch only (`#9007`); old `/stores` links land on the closure page, not `/shop` (`#9002`). The directory scenarios (`#4001`–`#4004`, `#4006`, `#4007`, `#6028`, and the planned directory blocks) are withdrawn, ids kept; remove their tests and the store seed in the coordinated pull request. `#4005` (the name Shop) stands. New scenarios are in `platform.md`. · **Reconciled with tests**: 2026-11-23

A visitor opens Shop (called Stores until the merch shop's slice 1) at `/shop` and scans,
searches and pages a directory of published BJJ equipment stores. The old `/stores`
address redirects to `/shop`. Only the visible name and the address changed: the API
(`/api/v1/store`), the `Stores` flag and the `stores-*` / `store-card-*` test ids keep their
names. BJJ Éire's own merch sits above the directory, behind the `Merch` flag (app slice 2: the
catalogue, product pages and the organiser's product admin). There is no county and no type: search matches the name only, on the
loaded page. The app repo's page integration tests own the search-to-cards mechanics
once (`#4002` T4); this suite proves the visitor sees it against real data.

## Scenarios (must match test titles)

### UI

1. visitor should see the store list when opening Shop (`@smoke`) · `#4001`
2. visitor should see an empty state when no store matches the search · `#4002`
3. visitor should find only the store searched for by name · `#4002`
4. visitor should find a store by part of its name · `#4002`
5. visitor should not find a store by a word only in its description · `#4002`
6. visitor should see the no-data message when there are no stores to show · `#4003`
7. visitor should see a network error message when stores cannot be loaded because the connection fails · `#4003`
8. visitor should see a server error message when stores cannot be loaded because of a server problem · `#4003`
9. visitor should see a long unbroken description stay inside its card on a phone · none (exploration 2026-10-31, F2)
10. visitor should see Shop in the navigation instead of Stores · `#4005`
11. visitor should land on the Shop page when choosing Shop in the navigation · `#4005`, `#4006`
12. visitor should land on the Shop page when following an old Stores link <label> · `#4007`
13. visitor should return to the page before the old Stores link when going back · `#4007`
14. visitor should find a store when searching in a different letter case · `#4002`
15. visitor should see the full list again when clearing the search · `#4002`
16. visitor should see the search applied when opening a Shop link that carries a search term · `#4002`
17. visitor should see the store list on a phone · `#4001`
18. visitor should see a store with no description or logo as a card with its name and website link · `#4001`, `#4006`
19. visitor should see no match when searching for an unpublished store by its exact name · `#4001`
20. visitor should see the organiser sign-in when opening the shop admin without signing in · `#6017`
21. visitor should still see the store directory when the merch cannot be loaded · none
22. visitor should see the merch section fit a phone · `#6001`
23. visitor should see a product page fit a phone · `#6002`
24. visitor should still have their basket after reloading the page · `#6005`
25. visitor should see an empty basket with a way back to Shop when nothing has been added · `#6005`
26. visitor should find no accessibility violations on the merch section when opening Shop with merch on · `#6001`
27. visitor should find no accessibility violations on the seeded rashguard's product page · `#6002`
28. visitor should see BJJ Éire merch above the store directory when opening Shop · `#6001`
29. visitor should see a product's photos, description, price and sizes with sold-out sizes marked · `#6002`
30. visitor should see a store's logo on its card when the store has one · `#4001`
31. visitor should see the store list after retrying when stores failed to load · `#4003`
32. visitor should see a product marked "Out of stock" on Shop when none of its sizes can be bought · `#6001`
33. visitor should see every size of a wholly sold-out product marked sold out and be unable to add it to the basket · `#6002`
34. visitor should see each of a product's photos on its page · `#6002`
35. visitor should see "Product not found" when opening a hidden product's address · `#6002`, `#6014`
36. organiser should see a dispatched order with its tracking reference, and a refunded one, in the orders list · `#6018`
37. organiser should see a refund Stripe could not complete as "refund pending" and a late payment as "Paid late" · `#6021`
38. organiser should see seeded stock either side of the low-stock line, including hidden and draft products · `#6024`
39. visitor should find the store that sorts last on the last page of the directory · `#4003`
40. visitor should stay on the same page of stores after reloading · `#4003`
41. visitor should keep seeing the merch while paging the store directory · `#6004`

All in `stores.ui.acceptance.spec.ts` except 18, 19, 30, 31, 39 and 40, which are in `stores-seed-cases.ui.acceptance.spec.ts`, and 20, 21, 24, 25, 28, 29, 32, 33, 34 and 35, which are in `stores-merch.ui.acceptance.spec.ts`, and 41, which is in `stores-merch-paging.ui.acceptance.spec.ts`, and 36, 37 and 38, which are in `stores-merch-admin.ui.acceptance.spec.ts`, and 22 and 23, which are in `stores-merch-phone.ui.acceptance.spec.ts`, and 26 and 27, which are in `stores-merch.a11y.acceptance.spec.ts`; 6–8 are mocked; 12 is data-driven over two old links; 9 runs in its own `describe` at a
360px viewport on the desktop project; 17 runs in its own `@mobile` describe on the mobile projects only.

### API

1. client should receive each published store with its details (`@smoke`) · `#4001`
2. client should receive stores ordered by name · `#4001`
3. client should page through the directory in distinct slices with correct links · `#4003`
4. client should get a bad request for <param> "<value>" · `#4004`
5. client should get a validation error on <param> when <param> <value> is out of range · `#4004`
6. client should find the Shop address and no Stores address in the site map · `#4007`
7. client should receive an empty page when asking past the last page of the directory · `#4003`
8. client should not receive an unpublished store in the directory · `#4001`
9. client should receive the merch catalogue ordered by kind and then name · `#6001`
10. client should get a validation error on <param> when <param> <value> is out of range for the merch catalogue · `#6001`
11. client should get not found for <resource> that does not exist · `#6002`
12. client should be refused <action> in the shop admin without signing in · `#6017`
13. client should be refused a checkout whose quantities are out of bounds <case> · `#6005`
14. client should receive the delivery fee and the countries the shop delivers to · `#6006`
15. client should receive a product photo as a long-lived image · `#6002`

Scenarios 4 and 5 are data-driven over `tests/features/common/testdata/invalid-values.ts`
(non-numeric paging values; the paging bounds). Scenario 6 reads `/sitemap.xml` from the app host (`BASE_URL`), not the API, and compares the path of each `<loc>` entry. Errors are asserted as RFC 9457 problem
documents (`expectProblem`): status, `type`, and `field` + `errorCode`.

## Constraints

- No county filter and no type filter. Search matches the name only and is client-side:
  after `searchFor`, assert `expectResultCount(1)`.
- Partial name is `SEEDED_STORE_*_PARTIAL_NAME`, never `name.slice`.
- Environments hold full datasets. Assert that a seeded store is _included_ in the
  listing, never that page 1 equals the fixtures.
- Store cards show name, description and a website link. `status` and `isActive` are on
  the wire but never shown, so no scenario asserts them.

## Planned

Scenarios 1–9 predate the Planned convention; the test is their design note. New
scenarios get a block here first (see `specs/templates/feature-spec.md`).

### Stores becomes Shop (`#4005`–`#4007`)

The app now serves the directory at `/shop`. When these blocks were automated, the stores
page object's route became `/shop`, UI scenario 1's title became "visitor should see the
store list when opening Shop", and scenarios 1–9 then proved `#4006` on the new address.
The heading and tab title say "Shop"; the directory's own copy (search label, counts, the
"No Stores Found" empty state) is unchanged, because it names the stores, not the section.

#### visitor should see Shop in the navigation instead of Stores

- Covers: `#4005`
- Oracle: the app spec `specs/features/shop.md` (the section is called Shop at `/shop`). Not a calculation shared with the app.
- Steps:
  1. When a visitor opens the home page
- Expected results:
  - Then the header offers a Shop link to `/shop`
  - And the header offers no Stores link
  - And the footer quick links offer a Shop link to `/shop`

Test design: UI · @acceptance · flags pinned on · not mocked · default seed

#### visitor should land on the Shop page when choosing Shop in the navigation

- Covers: `#4005`, `#4006`
- Oracle: the seeded stores, and the app spec's page name "Shop". Not a calculation shared with the app.
- Steps:
  1. When a visitor opens the home page
  2. And the visitor chooses Shop in the header
- Expected results:
  - Then the address is `/shop`
  - And the main heading is "Shop"
  - And the tab title is "Shop | BJJ Éire"
  - And a seeded store's card is listed

Test design: UI · @acceptance · `SEEDED_STORE_*` (seeded) · not mocked · default seed

#### visitor should land on the Shop page when following an old Stores link <label>

- Covers: `#4007`
- Oracle: the app spec `specs/features/shop.md` FR-004 (`/stores/*` redirects to `/shop` with replace). Not a calculation shared with the app.
- Steps:
  1. When a visitor opens <address>
- Expected results:
  - Then the address is `/shop`
  - And the main heading is "Shop"
  - And a seeded store's card is listed

Test design: UI · @acceptance · data-driven over `to the directory` (`/stores`) and `to a page under it` (`/stores/some-old-page`) · not mocked · default seed

#### visitor should return to the page before the old Stores link when going back

- Covers: `#4007`
- Oracle: the app spec FR-004 (the redirect replaces the history entry, so `/stores` is not left in history). Not a calculation shared with the app.
- Steps:
  1. When a visitor opens Gyms
  2. And the visitor opens `/stores`
  3. And the visitor goes back
- Expected results:
  - Then the address is `/gyms`

Test design: UI · @acceptance · not mocked · default seed

#### client should find the Shop address and no Stores address in the site map

- Covers: `#4007`
- Oracle: the app spec FR-004 (the site map lists `/shop` and not `/stores`). Not a calculation shared with the app.
- Steps:
  1. When a client requests the site map from the app
- Expected results:
  - Then it lists the Shop address
  - And it lists no address under the old Stores one

Test design: API (static file on the app host) · @acceptance · not mocked

### Directory seed cases (`#4001`, planned 2026-11-19)

The app's test dataset seeds `Fastnet Grappling Co` (`acce77500000000000000004`, `isActive: false`) and `Burren Mats`
(`acce77500000000000000005`, no description, no logo) for these blocks, and `Celtic Grappling Supply` (`acce77500000000000000002`) carries the one seeded logo (`/bjjeire.svg`); all are in `tests/features/stores/seeded.ts`, with Fastnet outside `SEEDED_STORES_BY_NAME`.

#### client should not receive an unpublished store in the directory

- Covers: `#4001`
- Oracle: the app's STC overlay `#4001` (inactive stores are excluded) and the seed file's `isActive: false`. Not a calculation shared with the app.
- Steps:
  1. When a client requests the store directory, page by page to the end
- Expected results:
  - Then no store has the unpublished store id
  - And no store has the unpublished store name
  - And every store the directory reported was received
  - And the published store seeded alongside it is listed
- Why: an unpublished store is one the owner took down; listing it would send visitors to a shop BJJ Éire no longer vouches for.

Test design: API · @acceptance · seeded (`Fastnet Grappling Co`, `Burren Mats` as control) · not mocked · default seed. The API has no name filter (`GET /api/v1/store` takes only `page` and `pageSize`, 1 to 100), so absence is proved by walking every page: start at `page=1`, `pageSize=100`, follow `hasNextPage` until false, and collect every `id` and `name`. Do not stop at page 1: environments hold full datasets. Assert the walk collected as many stores as the first page's `totalItems`, so a walk cut short cannot pass. Also assert the published store seeded alongside it (`SEEDED_STORE_BURREN_MATS`) is listed, so the test cannot pass on an environment that lacks the new seed. Add a loop bound to the walk and fail with a message if it is exceeded.

#### visitor should see a store with no description or logo as a card with its name and website link

- Covers: `#4001`, `#4006`
- Oracle: the seed file (`description: null`, `logoUrl: null`) and the app spec (cards show name, description and a website link; both description and logo are optional). Not a calculation shared with the app.
- Steps:
  1. When a visitor opens Shop
  2. And the visitor searches for the seeded store's name
- Expected results:
  - Then one card is shown, named as the seeded store
  - And it links to the store's website
  - And it shows no description
  - And it shows the logo fallback in place of a logo image
- Why: the card is the only place a missing field can render as an empty box or a broken image.

Test design: UI · @acceptance · seeded (`Burren Mats`) · not mocked · default seed. Search by name, then `expectResultCount(1)`. Explored 2026-11-19: the card renders a heading "Burren Mats", a placeholder shopping-bag tile in the logo area (`store-card-logo-fallback`), and one link "Visit Website" (accessible name "Visit Website for Burren Mats") to `https://burren-mats.example.ie/`. No `store-card-description` and no `store-card-logo` image exist. Assert absence of those two and visibility of the fallback and link, rather than asserting on empty text.

#### visitor should see a store's logo on its card when the store has one

- Covers: `#4001`
- Oracle: the seed file `celtic-grappling-supply.json` (`logoUrl: "/bjjeire.svg"`, seeded 2026-11-28 for mutation gap G5) and the app spec (a card shows the store's logo when it has one). Not a calculation shared with the app.
- Steps:
  1. When a visitor opens Shop
  2. And the visitor searches for the seeded store's name
- Expected results:
  - Then one card is shown, named as the seeded store
  - And it shows the store's logo, loaded from the seeded address
  - And it shows no logo fallback
- Why: a logo shown on the wrong store, or swapped for the placeholder, tells the visitor the directory is careless with the shops it lists.

Test design: UI · @acceptance · seeded (`Celtic Grappling Supply`, `acce77500000000000000002`) · not mocked · default seed · in `stores-seed-cases.ui.acceptance.spec.ts`. Add `logoUrl: '/bjjeire.svg'` to `SEEDED_STORE_CELTIC_GRAPPLING_SUPPLY` in `tests/features/stores/seeded.ts`, and an `expectCardLogo(name, logoUrl)` reader in `stores.page.ts` that asserts the `store-card-logo` image's `src` ends with the seeded address, that it loaded (`naturalWidth > 0`, so a broken address cannot pass) and that `store-card-logo-fallback` is absent. Its alt text is `uiContent.shop.card.logoAlt` plus the store name. The logo is the site's own `/bjjeire.svg`, which every web image serves, so the fixture needs no image of its own. It differs in shape from the real stores' `/images/stores/<id>/<id>-lg.webp`, which is fine because the card does not care about the shape. Kills `store:rotate:logoUrl` (another store's logo or a null lands on this card) and `store:mangle:logoUrl`.

#### visitor should see no match when searching for an unpublished store by its exact name

- Covers: `#4001`
- Oracle: the seed file `fastnet-grappling-co.json` (`isActive: false`) and the app's STC overlay `#4001`. Not a calculation shared with the app.
- Steps:
  1. When a visitor opens Shop
  2. And the visitor searches for the published seed store and sees it listed
  3. And the visitor searches for the unpublished store's exact name
- Expected results:
  - Then the no-match message is shown
  - And no store is listed
- Why: a store the owner took down that still turns up when a visitor searches for it by name sends them to a shop BJJ Éire no longer vouches for.

Test design: UI · @acceptance · seeded (`Fastnet Grappling Co`, name from `SEEDED_STORE_FASTNET_GRAPPLING_CO`) · not mocked · default seed. Explored: the page shows "Showing 0 stores" and the "No Results Found" state; the existing empty-state expectation for scenario UI 2 can be reused. Search is client-side over the loaded set (the page fetches `pageSize=100` when a term is entered), so the absence is proved by the API walk; this block only proves the visitor sees it. Step 2 is a positive control (`SEEDED_STORE_BURREN_MATS`, `expectResultCount(1)`), so the test cannot pass on an environment where the seed was never loaded.

Paging needs no more seeded stores. API scenario 3 already pages the seed in distinct slices with a small `pageSize`. The UI pager is owned at T4 by the app's `shop-page.integration.test.tsx` (`#4003`, `seedStoresPaged`). Seeding 21 stores only to page the UI at the fixed size of 20 would be data for its own sake. _Superseded 2026-12-02_: the owner asked for the seed to support end-to-end journeys at the top of the pyramid, and the app seed now has 21 published stores; see "Seeded shop states".

### Directory retry (`#4003`, planned 2026-12-02)

Accepted from `specs/exploration/2026-10-31-stores-review.md` (candidate "see the store list after retrying", session note 6: a 500 shows the error with Retry, and Retry recovers). Gyms, Events and Competitions each have the retry journey; the directory stops at the error message (UI 7 and 8).

#### visitor should see the store list after retrying when stores failed to load

- Covers: `#4003`
- Oracle: a fixed mock (one server error, then the real directory) and a seeded store.
- Steps:
  1. Given the store service is briefly unavailable
  2. When a visitor opens Shop
  3. And the visitor retries the request
- Expected results:
  - Then stores are listed
  - And no error message is shown
- Why: a visitor who hits one failed request must be able to recover without reloading the page.

Test design: UI · @acceptance · `SEEDED_STORE_ARAN_FIGHT_GEAR` · mocked failure only (`mockServerErrorOnce` from the core fixtures answers the first `GET /api/v1/store` with a 500 and lets the next one through to the real backend) · default seed. Mirrors `visitor should see the gym list after retrying when gyms failed to load`: reuse `retryAfterError()`. Do not search before the recovery check: a search sends a fresh request that would succeed on its own and hide a broken Retry. Prove recovery from the retry alone (the list is not empty, then `expectNoError()`). Scenario 8 owns the error message itself, so this block does not assert it. Only after the list is proven rendered may the test search by the seeded name and `expectResultCount(1)`, to show the real store came back.

### Merch switched off (`#6026`, planned 2026-11-18, slice 0)

Behaviour: `bjjeire-java/specs/stc/shop/spec.md` § `#6026` and ADR-0016. The `Merch` switch is off by default
(`FEATURE_MERCH=false`). Production and the default Compose stack run it off until the shop launches, but a local
`.env` may switch it on, as a stack with every flag on does. While it is off, every product and order route answers
404 before sign-in, whatever token is sent. No merch screen exists yet, so the visitor-facing half of `#6026` (no
merch section, basket, product page or merch admin screen) has its block under "BJJ Éire merch on Shop" below. No test claims this
block yet.

#### client should not reach the merch shop while merch is switched off <route>

- Covers: `#6026`
- Oracle: ADR-0016 and the app's STC overlay (`/api/v1/product/**` and `/api/v1/order/**` answer 404 `urn:bjjeire:not-found` while `Merch` is off). Not a calculation shared with the app.
- Steps:
  1. Given the environment's flag endpoint reports `Merch: false`
  2. When a client calls <route> without a token
- Expected results:
  - Then the response is a 404 problem document of type `urn:bjjeire:not-found`
  - And it carries a `traceId`
  - And it is not a 401: the route is absent, not protected
- Why: a switched-off shop that answered 401 instead would tell anyone probing the API that order and product routes exist, and a 200 would mean guest checkout is open before launch.

Test design: API · @acceptance · data-driven over `the catalogue` (`GET /api/v1/product`), `the delivery fee` (`GET /api/v1/order/delivery`), `checkout` (`POST /api/v1/order`), `the organiser's orders` (`GET /api/v1/order/admin`) and `the shop webhook` (`POST /api/v1/order/stripe-webhook`) · not mocked · no data. Read `/api/v1/featureflag` first and skip, with the reason, when it reports `Merch: true`, the way the shared `featureSwitchedOnGiven` in `src/api/support/feature-switched-on.ts` reads it. That helper asserts the flag is on and fails, naming `MERCH_FLAG`, when it is off, so it serves the Merch-on blocks; this block needs the opposite read (the flag off), so its describe reads the flag itself. The stores slice's own copies, `tests/features/stores/merch-switched-on.ts` and `merch-switched-on-ui.ts`, also assert on, and are not used here. A stack with every flag on skips it by design; run it against one started with `FEATURE_MERCH=false` (or the default). With `Merch` on, the catalogue answers 200 (app slice 2) and the order routes still answer 404 only because no controller exists yet, so a 404 there proves nothing about the switch. Assert with `expectProblem` (status and `type`), never on the `detail` wording.

### BJJ Éire merch on Shop (`#6001`–`#6004`, `#6026`, planned 2026-11-19, slice 2)

Behaviour: `bjjeire-java/specs/features/shop.md` Part 2 (User Story 5) and `specs/stc/shop/spec.md` § `#6001`–`#6004`.
With the `Merch` switch on, Shop shows a "BJJ Éire merch" section above the directory search, and each product has a
page at `/shop/products/<slug>`. The app's test dataset (`seeder/data-test/products/`) seeds three published products
with one photo each: `Harp Rashguard` (`harp-rashguard`, €45.00; S, M, L in stock, XL `stock: 0`), `Competition Shorts`
(`competition-shorts`, €35.00; M only, 4 in stock) and `Logo T-Shirt` (`logo-t-shirt`, €25.00; S, M, L). No seeded
product is wholly sold out, so the card's "Out of stock" mark is owned at T4 by the app's
`shop-page-merch.integration.test.tsx`. Test ids: `merch-featured*`, `merch-card-*`, `product-page-*`
(`src/constants/merchDataTestIds.ts`). Blocks marked in `Scenarios` are claimed by tests in `tests/features/stores/`; the rest are still unclaimed.

#### visitor should see BJJ Éire merch above the store directory when opening Shop

- Covers: `#6001`
- Oracle: the app's product test seed (names, kinds, prices). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens Shop
- Expected results:
  - Then a "BJJ Éire merch" section is shown above the directory search
  - And it lists the seeded rashguard, shorts and t-shirt, in that order
  - And the seeded rashguard's card shows its photo, its name, "Rashguard" and "€45.00"
  - And the seeded rashguard's card has no "Out of stock" mark
  - And the store directory still lists stores below
- Why: the merch is the reason for the feature; placing it at the top of Shop was the owner's request, and a wrong price, kind or photo on the card is what a shopper would notice first.

Test design: UI · @acceptance @merch-on · seeded products · not mocked · default seed. Config grep-excludes `@merch-on` unless `MERCH_FLAG=on`; the Given step fails naming `MERCH_FLAG` when the real flag disagrees. The environment may hold more products than the seed: assert the seeded three are present and in kind order relative to each other, never that the section holds exactly three. The photo is checked as loaded (`naturalWidth > 0`). Planned again 2026-11-28 from the mutation audit `specs/mutation/2026-11-28-stores.md` (G1 to G4): this one desktop journey is the home for all four gaps, so no further merch-card block is added. The page object exposes per-field readers for the card: `expectMerchCardPhotoLoaded`, `expectMerchCardName`, `expectMerchCardKind`, `expectMerchCardPrice` and `expectMerchCardNotOutOfStock`; the spec calls them, one per assertion, and `SEEDED_RASHGUARD` carries `kind: 'Rashguard'`. The no-stock-mark check asserts both the stock mark test id's absence and no "Out of stock" text on the card. "Below" is proved by the first directory card's top being below the merch section's bottom; no named seeded store is assumed on page 1 of the unfiltered directory. "Out of stock" means no size can be bought: `specs/stc/shop/spec.md` § `#6001` and the app spec (`#6001`) say the card shows it "when no size can be bought". The seeded rashguard has XL at `stock: 0` but S, M and L in stock, so its card must show no mark, which also proves a single sold-out size does not mark the card. No seeded product is wholly sold out, so the positive mark stays at T4 (see the note under this section's intro). Photo identity (G4) moved to the product-page block "visitor should see a product's photos, description, price and sizes with sold-out sizes marked", because it needs the visitor to open the product; this block only checks the photo loaded. Keep the phone block for layout, and let it keep its content check.

#### visitor should see a product's photos, description, price and sizes with sold-out sizes marked

- Covers: `#6002`
- Oracle: the seed file `acceptance-products.json` (`harp-rashguard`: S, M, L in stock; XL `stock: 0`). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens Shop
  3. And the visitor opens the seeded rashguard
- Expected results:
  - Then the product page shows its name, "Rashguard", "€45.00", its description and its photo
  - And it offers the sizes S, M, L and XL, in that order
  - And XL is marked sold out and cannot be chosen
  - And M can be chosen
  - And the product page's first photo is the photo its card showed on Shop
- Why: a shopper who picks a size that is gone would only find out at payment.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · default seed. Open it from its card, not by address, so the card link is proved too. The sizes are radio buttons; the sold-out one is named "XL, sold out". Photo identity (G4, from the mutation audit `specs/mutation/2026-11-28-stores.md`): on Shop, read the rashguard card image's `src` (`/api/v1/product/photo/<hash>`) before opening the product, then assert the product page's first photo has the same `src`; a card showing another product's photo then fails. No hash goes in `seeded.ts`.

#### visitor should see "Product not found" with a way back to Shop when opening a product that is not on sale

- Covers: `#6002`
- Oracle: the app's STC overlay `#6002` (a draft, hidden or unknown product answers 404 and the page says "Product not found"). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens the address of a product that does not exist
- Expected results:
  - Then the page says "Product not found"
  - And it offers a link back to Shop, which leads to `/shop`
- Why: an old or mistyped link must not leave a visitor on an error screen with nowhere to go.

Test design: UI · @acceptance @merch-on · no data (a slug that is never seeded, such as `no-such-product-<unique>`) · not mocked.

#### visitor should see no merch section on Shop when no product is on sale

- Covers: `#6003`
- Oracle: the app's STC overlay `#6003` (an empty catalogue means no section and no placeholder). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. And no product is on sale
  3. When a visitor opens Shop
- Expected results:
  - Then there is no "BJJ Éire merch" section and no placeholder for one
  - And a seeded store's card is listed
- Why: an empty "BJJ Éire merch" heading would look like the shop is broken rather than not yet stocked.

Test design: UI · @acceptance @merch-on · mocked catalogue (route `GET /api/v1/product` answered with an empty page), because the test dataset always seeds products and the suite never hides the seeded ones · directory not mocked · default seed. The API half (an empty page) is owned at T2 by the app's `ProductIT`.

#### visitor should keep seeing the merch while searching the store directory

- Covers: `#6004`
- Oracle: the seeded rashguard and a store name that matches nothing.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens Shop
  3. And the visitor searches the directory for a name no store has
- Expected results:
  - Then the directory shows its no-match message
  - And the "BJJ Éire merch" section still lists the seeded rashguard
- Why: search belongs to the directory; a merch section that vanished while searching would look like the shop closed.

Test design: UI · @acceptance @merch-on · seeded products · not mocked · default seed. Use a unique nonsense term. The app's page test owns the "fetched once" half (`#6004` T4).

#### client should receive the published merch without stock counts

- Covers: `#6001`, `#6002`
- Oracle: the seed file `acceptance-products.json` and the app's STC contract (sizes carry `available` and `soldOut`, never `stock` or `held`). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client requests the merch catalogue and the seeded rashguard's page
- Expected results:
  - Then the catalogue includes the three seeded products with their kind and price
  - And the rashguard's sizes are S, M, L and XL, with XL sold out
  - And no size carries a stock count or a held count
- Why: stock counts are the organiser's business data; exposing them tells competitors and scrapers what sells.

Test design: API · @acceptance @merch-on · seeded products · not mocked · default seed. Use `productsPageSchema` and `productSchema` from `src/api/features/stores/products.schemas.ts` (re-exported from the generated contract). Assert the absence of `stock` and `held` on the raw JSON, not after schema parsing, which would strip them.

#### visitor should see only the store directory on Shop while merch is switched off

- Covers: `#6026`
- Oracle: ADR-0016 and the app's STC overlay `#6026`. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched off
  2. When a visitor opens Shop
  3. And the visitor opens the seeded rashguard's product address
- Expected results:
  - Then Shop shows the store directory and no "BJJ Éire merch" section
  - And the product address does not show the product
- Why: the owner launches merch when stock and photos are ready; a half-visible shop before then would take orders it cannot fill.

Test design: UI · @acceptance · not mocked. Read `/api/v1/featureflag` first and skip, with the reason, when it reports `Merch: true` (same rule as the API block above). The product address falls back to the app's default page while the switch is off; assert the product name is absent rather than a particular landing page.

### Organiser manages merch (`#6013`, `#6014`, `#6016`, planned 2026-11-19, slice 2)

Behaviour: `bjjeire-java/specs/features/shop.md` Part 2 (User Story 6). The organiser signs in with the existing
organiser sign-in and manages products at `/admin/shop` and `/admin/shop/products/<id>`. No navigation entry leads
there. Test ids: `merch-admin-*`. Every block here creates its own product with a unique slug and deletes or hides
it afterwards (only a draft can be deleted; a published one is hidden). They never edit the three seeded products.
No test claims these blocks yet.

#### organiser should save a new product as a draft that visitors cannot see

- Covers: `#6013`
- Oracle: the product the test creates, with a unique name and slug.
- Steps:
  1. Given the organiser is signed in with the local organiser sign-in
  2. When the organiser adds a rashguard with a price and stock in three sizes
  3. And adds a photo to it
- Expected results:
  - Then the shop admin lists it as a draft
  - And its photo is shown in the editor
  - And a visitor opening Shop does not see it in the merch section
  - And a visitor opening its product address sees "Product not found"
- Why: the organiser prepares products before launch; a draft that leaked onto Shop could be bought before it is ready.

Test design: UI · @acceptance @merch-on @local-sign-in · creates its own draft (unique slug), deletes it afterwards · not mocked · local and docker only. Upload a small PNG fixture (under 5 MB). Check the visitor half in a second, signed-out browser context.

#### organiser should publish a product so visitors see it, and hide it so they no longer do

- Covers: `#6014`
- Oracle: the product the test creates.
- Steps:
  1. Given the organiser is signed in with the local organiser sign-in
  2. And has a draft product with a photo
  3. When the organiser publishes it
  4. And later hides it
- Expected results:
  - Then after publishing, a visitor sees it in the merch section and can open its page
  - And after hiding, a visitor no longer sees it in the merch section and its page says "Product not found"
- Why: publishing and hiding are how the organiser launches and withdraws merch.

Test design: UI · @acceptance @merch-on @local-sign-in · creates its own product, hides it at the end · not mocked · local and docker only. A write evicts the catalogue cache on the API replica that served it; the other replicas' copy expires within 30 seconds, and the SPA refetches a merch read older than 30 seconds (SC-006: within a minute). On a single-replica stack the next read shows the change. On a multi-replica environment, poll the visitor page for up to 60 seconds rather than asserting on the first read.

#### organiser should see a size the shop shows as sold out straight after setting its stock to zero

- Covers: `#6016`
- Oracle: the product the test creates, published with stock in three sizes.
- Steps:
  1. Given the organiser is signed in with the local organiser sign-in
  2. And has published a product with stock in sizes S, M and L
  3. When the organiser sets the stock of M to 0
- Expected results:
  - Then the stock table shows M with 0 available
  - And a visitor opening the product sees M marked sold out and cannot choose it
  - And S and L can still be chosen
- Why: SC-006 (the shop reflects a stock change within a minute); a size shown in stock after it ran out is a sale the organiser cannot fill.

Test design: UI · @acceptance @merch-on @local-sign-in · creates its own product, hides it at the end · not mocked · local and docker only. Same caching note as the block above.

### Directory search behaviour (planned 2026-11-18)

Explored live: the search box is case-insensitive, updates the "Found N store(s)" count, keeps the term in the
address as `?q=`, and a "Clear search" button restores the full list. None of this has a scenario yet.

#### visitor should find a store when searching in a different letter case

- Covers: `#4002`
- Oracle: the seeded store `SEEDED_STORE_ARAN_FIGHT_GEAR`. The name is matched whatever the case typed.
- Steps:
  1. When a visitor opens Shop
  2. And the visitor searches for the seeded store's name in upper case
- Expected results:
  - Then only that store is listed
- Why: a case-sensitive match would send visitors who type "aran" to an empty state although the store exists.

Test design: UI · @acceptance · `SEEDED_STORE_ARAN_FIGHT_GEAR` · not mocked · default seed. Use `name.toUpperCase()`; assert `expectResultCount(1)` then `expectCardData`.

#### visitor should see the full list again when clearing the search

- Covers: `#4002`
- Oracle: the seeded store `SEEDED_STORE_ARAN_FIGHT_GEAR` narrows the list to one card; clearing the search widens it again.
- Steps:
  1. When a visitor opens Shop
  2. And the visitor searches for the seeded store's name
  3. And only that store is listed
  4. And the visitor clears the search
- Expected results:
  - Then the search box is empty
  - And more than one store is listed
  - And the address carries no search term
- Why: a visitor stuck on a one-store result with no way back would think the directory is nearly empty.

Test design: UI · @acceptance · `SEEDED_STORE_ARAN_FIGHT_GEAR` · not mocked · default seed. Use the existing `clearSearchWithButton()`. After clearing, assert `expectMoreThanOneResult()` (more than one card, never a named second store or the unfiltered count: the environment holds a full dataset).

#### visitor should see the search applied when opening a Shop link that carries a search term

- Covers: `#4002`
- Oracle: the seeded store `SEEDED_STORE_ARAN_FIGHT_GEAR`; a shared link `/shop?q=<name>` shows only that store.
- Steps:
  1. When a visitor opens a Shop link that already searches for the seeded store's name
- Expected results:
  - Then the search box holds that name
  - And only that store is listed
- Why: a shared or bookmarked search that loads the full list instead misleads the person who opens it.

Test design: UI · @acceptance · `SEEDED_STORE_ARAN_FIGHT_GEAR` · not mocked · default seed. Open `/shop?q=<encoded name>` through `gotoRoute`; the term travels in the address as `q`. Also check the search box, so this is not satisfied by a filtered list with an empty box.

#### visitor should see the store list on a phone

- Covers: `#4001`
- Oracle: the seeded store `SEEDED_STORE_ARAN_FIGHT_GEAR`: its card shows name, description and a website link.
- Steps:
  1. When a visitor opens Shop on a phone
  2. And the visitor searches for the seeded store's name
- Expected results:
  - Then the store list is displayed
  - And only that store is listed
  - And the seeded store's card shows its name, description and website link
  - And the page fits the screen
- Why: a phone card that drops its details or a page that scrolls sideways makes the directory unusable for most visitors; the only other phone check uses a mocked long description.

Test design: UI · `@mobile` · `@acceptance` (not `@smoke`: smoke scenario 1 already runs on the mobile projects) · `SEEDED_STORE_ARAN_FIGHT_GEAR` · not mocked · searched by name so the card does not depend on page 1 of the unfiltered list · phone viewport (mobile-iphone and mobile-galaxy projects), in its own `@mobile` describe.

#### client should receive an empty page when asking past the last page of the directory

- Covers: `#4003`
- Oracle: the app spec FR-001 (`PagedResponse<StoreDto>`) and the observed contract: `data` empty, no next page, a previous page link.
- Steps:
  1. When a client requests a page far past the last one
- Expected results:
  - Then the page has no stores
  - And it reports no next page
  - And it reports a previous page
- Why: a client paging with a stale total that got an error or repeated entries would loop or crash instead of stopping.

Test design: API · @acceptance · not mocked · default seed. Use `page=10000`, `pageSize=20`; parse with the stores page schema and assert `data` length 0, `hasNextPage` false, `hasPreviousPage` true. Do not assert `totalItems` (the environment holds a full dataset).

### Merch catalogue contract, access and resilience (planned 2026-11-21)

Explored live on the Docker stack (all flags on): `GET /api/v1/product` answers a `PagedResponse` of summaries
(`slug`, `name`, `kind`, `priceCents`, `currency`, `photo`, `soldOut`), kind then name; `GET /api/v1/product/<slug>`
adds `description`, `photos` and `sizes` (`id`, `available`, `soldOut`); `GET /api/v1/product/photo/<hash>` serves the
image; `/api/v1/product/admin` answers 401 without a token; `/admin/shop` shows "Organiser sign-in". Seeded data gaps
are listed in the report that accompanied this plan (no wholly sold-out product, no product with more than one photo).

#### client should receive the merch catalogue ordered by kind and then name

- Covers: `#6001`
- Oracle: the app spec Part 2 ("Products are listed by kind (rashguards, shorts, t-shirts), then name") and the seeded kinds `Harp Rashguard` (rashguard), `Competition Shorts` (shorts), `Logo T-Shirt` (t-shirt). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client requests the merch catalogue
- Expected results:
  - Then the seeded rashguard is listed before the seeded shorts
  - And the seeded shorts are listed before the seeded t-shirt
  - And each seeded product carries its price in cents and its currency
- Why: the order is the shop window; a catalogue that put t-shirts before the flagship rashguard would change what a shopper sees first.

Test design: API · @acceptance @merch-on · seeded products · not mocked · default seed. Config grep-excludes `@merch-on` unless `MERCH_FLAG=on`; the Given step fails naming `MERCH_FLAG` when the real flag disagrees (the catalogue answers 404 with Merch off). Request `pageSize=100` and assert only the relative order of the three seeded products (`expectRelativeOrder`), never that they are the only products. Prices: `4500`, `3500`, `2500` cents, `EUR`. Needs the `ProductSummaryDto` Zod schema noted in the stock-count block above. This owns ordering, so the UI merch block asserts presence and relative order once and no more.

#### client should get a validation error on <param> when <param> <value> is out of range for the merch catalogue

- Covers: `#6001`
- Oracle: the same paging contract as the directory (`page` at least 1, `pageSize` 1 to 100) and the shared `OUT_OF_RANGE_PAGING_VALUES` data. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client requests the merch catalogue with <param> <value>
- Expected results:
  - Then the request is rejected because <param> is out of range
- Why: an unbounded page size on a public product list is a cheap way to make the shop slow for everyone.

Test design: API · @acceptance @merch-on · data-driven over `OUT_OF_RANGE_PAGING_VALUES` from `tests/features/common/testdata/invalid-values.ts` · not mocked · no data. Config grep-excludes `@merch-on` unless `MERCH_FLAG=on`; the Given step fails naming `MERCH_FLAG` on a mismatch. Observed: `page=0&pageSize=101` answers 400 `urn:bjjeire:validation-error` with `errors` entries `{field: "Page"|"PageSize", errorCode: "VALUE_OUT_OF_RANGE"}`; assert through `expectProblem` with `ValidationErrorCode.ValueOutOfRange`. Add a non-numeric case only if the generator finds the shared `INVALID_INTEGER_QUERY_VALUES` behave the same (not yet probed).

#### client should get not found for <resource> that does not exist

- Covers: `#6002`
- Oracle: the app's STC overlay `#6002` (a draft, hidden or unknown product answers 404) and the problem-document contract (`urn:bjjeire:not-found`). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client requests <resource> that does not exist
- Expected results:
  - Then the response is a not-found problem document
  - And it carries a trace id
- Why: the product page's "Product not found" screen depends on this answer being a clean 404 and not a 500 or an empty 200.

Test design: API · @acceptance @merch-on · data-driven over `a product` (`GET /api/v1/product/no-such-product-<unique>`) and `a photo` (`GET /api/v1/product/photo/` followed by 64 zeros) · not mocked · no data. Config grep-excludes `@merch-on` unless `MERCH_FLAG=on`; the Given step fails naming `MERCH_FLAG` on a mismatch. Assert with `expectProblem` (404, `ProblemType.NotFound`), never the `detail` wording. Observed on 2026-11-21: both answer 404 `urn:bjjeire:not-found` with `traceId`.

#### client should be refused <action> in the shop admin without signing in

- Covers: `#6017`
- Oracle: the app spec User Story 6 item 5 (a person who is not the organiser is refused) and `urn:bjjeire:unauthorized`. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. And the seeded rashguard is published
  3. When a client asks for <action> without a token
- Expected results:
  - Then the response is an unauthorised problem document
- Why: a product admin route that answered without a token would let anyone reprice, publish or hide the shop.

Test design: API · @acceptance @merch-on · data-driven over `listing the organiser's products` (`GET /api/v1/product/admin`), `creating a product` (`POST /api/v1/product/admin` with a valid-looking body and a unique slug; the planned `POST /api/v1/product` does not exist in the contract, create is on the admin path) and `publishing a product` (`POST /api/v1/product/admin/<seeded rashguard id>/publish`) · not mocked · seeded `harp-rashguard` is only the target of a refused call, so it is never changed. Route shapes confirmed against the OpenAPI contract and the app spec `#6017`; the seeded rashguard id comes from a GET by slug. No "unchanged" claim is asserted: the list is a read, the rashguard is already published and a create makes an invisible draft, so only the 401 can prove the refusal. A signed-in non-organiser case needs a second identity and is not planned here (see report).

#### visitor should see the organiser sign-in when opening the shop admin without signing in

- Covers: `#6017`
- Oracle: the app spec User Story 6 (the organiser signs in to `/admin/shop`) and the observed gate: heading "Organiser sign-in". Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a signed-out visitor opens the shop admin
- Expected results:
  - Then the organiser sign-in is shown
  - And no product is listed
  - And no product management control is shown
- Why: the product admin must not render its controls, even disabled, to someone who is not the organiser.

Test design: UI · @acceptance @merch-on @local-sign-in · no data · not mocked · local and docker only (the `@local-sign-in` tag stays for now; the gate's Sign in button renders on every environment and only its message changes with the local sign-in). Use a signed-out context (no storage state from the agent seed). The admin address is `/admin/shop`, opened with `gotoRoute`.

#### visitor should still see the store directory when the merch cannot be loaded

- Covers: none (the app spec's Part 2 prose says Shop shows the directory without the section and without an error when products cannot be loaded; no requirement issue states it)
- Oracle: a fixed mock body (a server problem document on the catalogue) and a seeded store.
- Steps:
  1. Given the merch shop is switched on
  2. And the merch catalogue answers with a server error
  3. When a visitor opens Shop
- Expected results:
  - Then there is no "BJJ Éire merch" section
  - And no error message is shown
  - And a seeded store's card is listed
- Why: a failing optional merch feed must not take down the directory the visitor came for.

Test design: UI · @acceptance @merch-on · mocked (route `GET /api/v1/product` answered with a 500 problem document built with `parseMockBody`; the directory is not mocked) · default seed. This is one of the empty, error and retry states the data policy allows to be mocked. Assert the absence of the error alert by role, not a particular copy, since the directory's own error copy is separate.

#### visitor should see the merch section fit a phone

- Covers: `#6001`
- Oracle: the seeded rashguard (name, "€45.00") and the app spec ("Product photos are never cropped"). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens Shop on a phone
- Expected results:
  - Then the seeded rashguard's card is shown with its photo, name and price
  - And the page does not scroll sideways
- Why: most shoppers arrive on a phone, and a product grid that overflows the screen loses the sale.

Test design: UI · `@mobile` · `@acceptance` · `@merch-on` · seeded `harp-rashguard` · not mocked · phone viewport (mobile-iphone and mobile-galaxy projects), in its own `@mobile` describe. Config grep-excludes `@merch-on` unless `MERCH_FLAG=on`; the Given step fails naming `MERCH_FLAG` on a mismatch. The photo counts as shown once it has loaded (natural width above zero). Reuse the page-fits-screen assertion the existing phone scenarios use. No pixel tolerances: check horizontal overflow only. Cropping of photos is a visual rule better held by a snapshot baseline (not planned).

#### visitor should see a product page fit a phone

- Covers: `#6002`
- Oracle: the seeded rashguard (sizes S, M, L, XL; XL is sold out and still listed) and the app spec ("Product photos are never cropped"). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens Shop on a phone
  3. And the visitor opens the seeded rashguard
- Expected results:
  - Then the product page shows its sizes and its photo
  - And the page does not scroll sideways
- Why: a size picker or photo that overflows the phone screen loses the sale.

Test design: UI · `@mobile` · `@acceptance` · `@merch-on` · seeded `harp-rashguard` · not mocked · opened by clicking the card, not by address · in the same `@mobile` describe as the scenario above. Same flag handling and overflow assertion; the photo counts as shown once it has loaded.

### Basket and guest checkout (`#6005`, `#6006`, `#6010`–`#6012`, `#6026`, planned 2026-11-23, slice 3)

Behaviour: `bjjeire-java/specs/features/shop.md` Part 2 (User Story 7) and `specs/stc/shop/spec.md` § `#6005`–`#6012`.
The basket lives in the browser (`localStorage` `bjjeire-basket`, product, size and quantity only). Checkout is a guest
form: name, email and an address in the Republic of Ireland or Northern Ireland (a `BT` postcode). Paying leaves for
Stripe's hosted Checkout, which the suite cannot drive (`competitions.md` F26), so no block here completes a payment.
Starting a checkout holds stock for 30 minutes, so any block that reaches the payment page uses a product the test
creates as the organiser, never the seeded products, and hides it afterwards. Delivery is free (`€0.00`) until the
organiser sets a fee on the shop admin's Settings tab (slice 4); read the fee from `GET /api/v1/order/delivery`, never
assume it. Test ids: `basket-*`, `checkout-*`, `order-*`,
`product-add-to-basket*`. No test claims these blocks yet.

#### visitor should see the size they chose in the basket with its price and a running total

- Covers: `#6005`
- Oracle: the seeded rashguard's name, price and an in-stock size. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor chooses an in-stock size of the seeded rashguard and adds it to the basket twice
  3. And opens the basket
- Expected results:
  - Then the basket lists the rashguard in that size with a quantity of 2
  - And it shows the item price and a line total of twice that price
  - And the basket total equals the line total
  - And the basket icon in the navigation shows 2 items
- Why: the shopper must see what they are about to buy before they pay.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · nothing reaches the API but reads. Start from an empty basket (clear `localStorage` in the fixture).

#### visitor should see the basket total follow a change of quantity

- Covers: `#6005`
- Oracle: the seeded rashguard's price.
- Steps:
  1. Given the merch shop is switched on
  2. And the visitor's basket holds one of an in-stock size of the seeded rashguard
  3. When the visitor raises its quantity to 2 in the basket
- Expected results:
  - Then the line total and the basket total are twice the price
- Why: a total that lags behind the quantity misstates what will be charged.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard` · not mocked. Seed the basket through the product page, not by writing `localStorage`.

#### visitor should see an item leave the basket when removing it

- Covers: `#6005`
- Oracle: the seeded `harp-rashguard` and `logo-t-shirt`.
- Steps:
  1. Given the merch shop is switched on
  2. And the visitor's basket holds the seeded rashguard and the seeded t-shirt
  3. When the visitor removes the t-shirt
- Expected results:
  - Then only the rashguard is left in the basket
  - And the basket total is the rashguard's line total
- Why: a shopper who changes their mind must not be charged for it.

Test design: UI · @acceptance @merch-on · seeded products · not mocked.

#### visitor should see the items, the delivery fee and the full amount before paying

- Covers: `#6006`
- Oracle: the seeded rashguard's price and the delivery fee the API reports (`GET /api/v1/order/delivery`; `€0.00` until slice 4).
- Steps:
  1. Given the merch shop is switched on
  2. And the visitor's basket holds one of the seeded rashguard
  3. When the visitor goes to checkout
- Expected results:
  - Then the order summary shows the items total, the delivery fee and their sum
  - And the pay button names that sum
  - And the visitor is asked for a name, an email and a delivery address
- Why: FR-009, the full amount before paying.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · nothing is submitted.

#### visitor should be asked for a Northern Ireland postcode when choosing Northern Ireland

- Covers: `#6006`
- Oracle: the app spec (Northern Ireland postcodes start BT).
- Steps:
  1. Given the merch shop is switched on
  2. And the visitor is at checkout with one item in the basket
  3. When the visitor chooses Northern Ireland and gives the postcode "SW1A 1AA"
  4. And asks to pay
- Expected results:
  - Then the form says a Northern Ireland postcode starting with BT is needed
  - And the visitor stays on the checkout page
- Why: FR-017, BJJ Éire delivers only to the Republic of Ireland and Northern Ireland.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · the form refuses it before any request.

#### client should be refused delivery to an address outside Ireland and Northern Ireland

- Covers: `#6006`
- Oracle: ADR-0016 and the app's STC overlay `#6006` (`urn:bjjeire:delivery-not-available`).
- Steps:
  1. Given the merch shop is switched on
  2. When a client with no token starts a checkout for one seeded rashguard to an address in <country> <postcode>
- Expected results:
  - Then the checkout is refused because BJJ Éire does not deliver there
  - And no payment page is returned
- Why: an address the shop cannot deliver to must never reach payment.

Test design: API · @acceptance @merch-on · data-driven over `GB` with `SW1A 1AA` and `FR` with no postcode · `409 urn:bjjeire:delivery-not-available` · not mocked · nothing is held (the address is checked before any stock).

#### visitor should leave for the payment page without being asked to sign in

- Covers: `#6012`, `#6006`
- Oracle: the product the test creates; Stripe's hosted Checkout origin.
- Steps:
  1. Given the organiser has published a product with stock (setup)
  2. And a visitor who is not signed in has one in their basket
  3. When the visitor gives a name, an email and an Irish address, accepts the terms and asks to pay
- Expected results:
  - Then the visitor is taken to Stripe's payment page
  - And at no point was the visitor asked to sign in or create an account
- Why: FR-016, anyone can buy as a guest.

Test design: UI · @acceptance @merch-on @local-sign-in @stripe-test · creates its own product (unique slug) as the organiser and hides it afterwards; the order it starts holds that product's stock for 30 minutes and is never paid · not mocked · local and docker only, with Stripe test keys. Stop at the `checkout.stripe.com` navigation; do not interact with Stripe's page.

#### visitor should be told an item sold out before paying

- Covers: `#6010`
- Oracle: the product the test creates.
- Steps:
  1. Given the organiser has published a product with stock in size M (setup)
  2. And a visitor has one of size M in their basket
  3. When the organiser sets the stock of M to 0
  4. And the visitor opens the basket
- Expected results:
  - Then the line is marked sold out
  - And the visitor cannot go on to checkout until they remove it
- Why: `#6010`, the shopper is told what changed before they pay.

Test design: UI · @acceptance @merch-on @local-sign-in · creates its own product, hides it at the end · not mocked · local and docker only. Same caching note as the organiser blocks above. The checkout-time half (`basket-changed` listing each line) is owned by the app's integration tests (`#6010` T2, T4).

_Withdrawn 2026-11-29 (`#6011`): the order link and its key were removed by the app's ADR-0019. An order is read
only in the account it is linked to; the replacing scenarios are in [accounts.md](accounts.md) (`#7008`–`#7011`). The
block above it is kept as this note so no planner proposes it again. Re-checked 2026-12-03 (app task T062): no
scenario in this file reads an order through a key, and the mail's "View your order" link, now `/account/orders/{id}`,
is covered by the `#7018` order-link blocks in [accounts.md](accounts.md). The `#6011` id stays withdrawn._

#### visitor should see no basket while merch is switched off

- Covers: `#6026`
- Oracle: ADR-0016 and the app's STC overlay `#6026`.
- Steps:
  1. Given the merch shop is switched off
  2. When a visitor opens Shop
  3. And opens the basket address directly
- Expected results:
  - Then the navigation shows no basket
  - And the basket address does not show a basket
- Why: no part of the shop is reachable before the owner switches it on.

Test design: UI · @acceptance · the default `Merch` flag (off) · not mocked. Same flag handling as "visitor should see only the store directory on Shop while merch is switched off".

### Organiser fulfils orders (`#6018`–`#6020`, `#6025`, planned 2026-11-28, slice 4)

Behaviour: `bjjeire-java/specs/features/shop.md` Part 2 (User Story 8) and `specs/stc/shop/spec.md` § `#6018`–`#6021`.
The organiser's Orders and Settings tabs are at `/admin/shop?tab=orders` and `/admin/shop?tab=settings`, behind the
organiser sign-in. The suite cannot complete a Stripe payment (`competitions.md` F26), so no block here has a paid
order: the blocks use an order the test starts and leaves unpaid ("Waiting for payment"), which holds its product's
stock for 30 minutes. Each block creates its own product with a unique slug as the organiser and hides it afterwards.
The paid-order scenarios are under Held. Test ids: `merch-admin-tabs`, `merch-admin-orders*`, `merch-admin-order-*`,
`merch-admin-settings*`. No test claims these blocks yet.

#### organiser should see a started order in the orders list with its items, amount and shopper

- Covers: `#6018`
- Oracle: the order the test starts: its product, size, quantity, the email and address it gives, and the total the checkout showed. Not a calculation shared with the app.
- Steps:
  1. Given the organiser has published a product with stock (setup)
  2. And a visitor has started a checkout for one of it with a unique email, and left it unpaid
  3. When the organiser opens the shop admin's Orders tab
- Expected results:
  - Then the order is listed, newest first, as "Waiting for payment"
  - And it shows the product, size and quantity, the total, the shopper's name and email, and the delivery address
  - And it offers neither "Mark dispatched" nor "Cancel and refund"
- Why: the organiser fulfils orders from this list; an order missing from it, or shown with the wrong address, is a parcel that never arrives.

Test design: UI · @acceptance @merch-on @local-sign-in @stripe-test · creates its own product and an unpaid order (the checkout is started through the API, `POST /api/v1/order`, so no browser reaches Stripe) · not mocked · local and docker only, with Stripe test keys. Find the row by the order's number or the unique email; the environment may hold other orders, so never assert the list's length or its first row.

#### organiser should see only the orders of the status they filter by

- Covers: `#6018`
- Oracle: the unpaid order the test started.
- Steps:
  1. Given a visitor has started a checkout and left it unpaid (setup)
  2. When the organiser shows only "Paid, to send" orders
  3. And then shows only "Waiting for payment" orders
- Expected results:
  - Then the started order is not listed among the paid ones
  - And it is listed among those waiting for payment
- Why: the organiser works through what is paid and waiting to be sent; an unpaid order there would be posted without payment.

Test design: UI · @acceptance @merch-on @local-sign-in @stripe-test · creates its own product and an unpaid order · not mocked · local and docker only. Use the "Show" select (`merch-admin-orders-filter`).

#### organiser should download the orders as a CSV file that lists the started order

- Covers: `#6018`
- Oracle: the unpaid order the test started (its number and unique email), and the export's name `order-<today's Irish date>.csv`. Not a calculation shared with the app.
- Steps:
  1. Given a visitor has started a checkout with a unique email and left it unpaid (setup)
  2. When the organiser exports the orders from the Orders tab
- Expected results:
  - Then a file named for today's date is downloaded
  - And its first line names the columns
  - And a row holds the order's number and the shopper's email
- Why: the organiser keeps the export for bookkeeping and posting; a file that drops orders or columns is a lost sale.

Test design: UI · @acceptance @merch-on @local-sign-in @stripe-test · creates its own product and an unpaid order · not mocked · local and docker only. Capture the download (`page.waitForEvent('download')`) and read its text; assert the header contains `number` and `email`, never the full column list (the app owns it, `OrderCsv.COLUMNS`). The SPA names the file by the browser's date, the API by the Irish date; they differ only between midnight UTC and midnight in Ireland, so accept either.

#### client should be refused dispatching or refunding an order that was never paid <action>

- Covers: `#6019`, `#6020`
- Oracle: the app's STC overlay (`order-not-confirmed` for a dispatch, `order-not-refundable` for a refund of an unpaid order). Not a calculation shared with the app.
- Steps:
  1. Given a visitor has started a checkout and left it unpaid (setup)
  2. When the organiser asks to <action> it
- Expected results:
  - Then the response is a conflict problem document of the matching type
  - And the order is still waiting for payment
- Why: dispatching an unpaid order gives the goods away; "refunding" one would tell the shopper money is coming that was never taken.

Test design: API · @acceptance @merch-on @local-sign-in @stripe-test · data-driven over `dispatch` (`POST /api/v1/order/admin/<id>/dispatch`, `{}`, expect `urn:bjjeire:order-not-confirmed`) and `refund` (`POST /api/v1/order/admin/<id>/refund`, `{"confirmDispatched":false}`, expect `urn:bjjeire:order-not-refundable`) · organiser token from the local sign-in · creates its own product and an unpaid order · not mocked. Assert with `expectProblem` (409 and `type`), never the `detail` wording. "Still waiting" is read back from `GET /api/v1/order/admin?status=AWAITING_PAYMENT`.

#### client should be refused <action> in the orders admin without signing in

- Covers: `#6025`
- Oracle: the app spec (only the organiser sees and changes orders) and `urn:bjjeire:unauthorized`. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client asks for <action> without a token
- Expected results:
  - Then the response is an unauthorised problem document
- Why: the orders list holds every shopper's name, email and address; a route that answered without a token would leak them.

Test design: API · @acceptance @merch-on · data-driven over `the orders list` (`GET /api/v1/order/admin`), `the orders export` (`GET /api/v1/order/admin?format=csv`), `the shop settings` (`GET /api/v1/order/admin/settings`) and `changing the delivery fee` (`PUT /api/v1/order/admin/settings`, `{"deliveryFeeCents":0,"version":0}`) · not mocked · no data. Assert with `expectProblem` (401, `ProblemType.Unauthorized`). Dispatch and refund need an order id; the block above covers them for the organiser, and the app's `OrderAdminIT` owns the refusals by role.

#### visitor should pay the delivery fee the organiser set

- Covers: `#6006`
- Oracle: the fee the test sets, and the price of the product it creates.
- Steps:
  1. Given the organiser has published a product with stock (setup)
  2. And the organiser sets the delivery fee to a value different from the current one on the Settings tab
  3. When a visitor with that product in their basket goes to checkout
- Expected results:
  - Then the order summary shows the new delivery fee and the items total plus that fee
- Why: FR-017, one flat fee per order that the organiser sets; a checkout that showed an old fee would charge a different amount than the shopper agreed to.

Test design: UI · @acceptance @merch-on @local-sign-in · creates its own product; reads the fee and its version from `GET /api/v1/order/admin/settings` first and puts the original fee back afterwards (data policy rule 5), because the fee is shared by every checkout on the stack · not mocked · local and docker only. Do not run in parallel with other checkout blocks: they read the same fee. Nothing is submitted to Stripe.

### Organiser sees sales and stock (`#6022`–`#6025`, planned 2026-12-02, slice 5)

Behaviour: `bjjeire-java/specs/features/shop.md` Part 2 (User Story 10) and `specs/stc/shop/spec.md` § `#6022`–`#6025`.
The dashboard is the admin area's own Dashboard tab, `/admin/dashboard` (beside Shop, shown while merch is on; moved there from inside the Shop admin on 2026-12-02 to follow the admin spec's `#8005`), behind the organiser sign-in, and
`GET /api/v1/order/admin/dashboard?period=` (`TODAY`, `LAST_7_DAYS`, `LAST_30_DAYS`, `THIS_YEAR`, or `CUSTOM` with
`from` and `to`). Periods are Irish calendar days. The suite cannot complete a Stripe payment (`competitions.md` F26),
so no block here makes a sale: the totals are checked against the orders list, and the stock against a product the
test creates and an unpaid order that holds some of it. Each block that creates a product uses a unique slug and hides
it afterwards. Test ids: `merch-admin-dashboard*`. No test claims these blocks yet.

#### organiser should see the stock left of each size with low and sold-out sizes marked

- Covers: `#6024`
- Oracle: the stock the test sets on its own product (M 20, L 3, XL 0) and the quantity its unpaid order holds; the low-stock level is 5, from the app spec. Not a calculation shared with the app. Scenario 38 ("organiser should see seeded stock either side of the low-stock line, including hidden and draft products") now covers the "Low" and "Sold out" marks on seeded products; this block keeps only the held-stock arithmetic (M 18 left) that needs its own product and unpaid order.
- Steps:
  1. Given the organiser has created and published a product with 20 of M, 3 of L and none of XL (setup)
  2. And a visitor has started a checkout for 2 of M and left it unpaid
  3. When the organiser opens the admin area's Dashboard tab
- Expected results:
  - Then the product's M row shows 18 left and "In stock"
  - And its L row shows 3 left and "Low"
  - And its XL row shows 0 left and "Sold out"
- Why: the organiser reorders from this table; a size shown in stock that is held or gone is a sale they cannot fill.

Test design: UI · @acceptance @merch-on @local-sign-in @stripe-test · creates its own product and an unpaid order (the checkout is started through the API, `POST /api/v1/order`) · not mocked · local and docker only, with Stripe test keys. Find the rows by the product's unique name within the "Stock left to sell" table (`merch-admin-dashboard-stock-row`); the environment may hold other products, so never assert the table's length.

#### organiser should see the dates of the period they pick

- Covers: `#6022`
- Oracle: today's date in Ireland (`Europe/Dublin`), worked out by the test. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on (setup)
  2. When the organiser opens the admin area's Dashboard tab
  3. And picks "Last 7 days"
- Expected results:
  - Then the dashboard first shows today's date and the four totals: "Paid orders", "Money taken", "Refunded" and "Net sales"
  - And after the pick it shows the period from six days before today to today
- Why: a period that is a day off in Irish time would put a late-evening sale in the wrong week.

Test design: UI · @acceptance @merch-on @local-sign-in · no data · not mocked. Read the period from `merch-admin-dashboard-range`. Around midnight UTC the browser's and Ireland's dates can differ; compute the date in `Europe/Dublin`.

#### organiser should see what is left of a size drop after a checkout holds it, on coming back to the dashboard

- Covers: `#6024`
- Oracle: the stock the test sets on its own product and the quantity its unpaid order holds.
- Steps:
  1. Given the organiser has created and published a product with 10 of S (setup)
  2. And the organiser has opened the admin area's Dashboard tab, which shows 10 of S left
  3. When a visitor starts a checkout for 5 of S and leaves it unpaid
  4. And the organiser opens the admin area's Shop tab and then the Dashboard tab again
- Expected results:
  - Then the product's S row shows 5 left and "Low"
- Why: FR-026; a dashboard shown from an earlier visit tells the organiser stock is there that a shopper is holding.

Test design: UI · @acceptance @merch-on @local-sign-in @stripe-test · creates its own product and an unpaid order through the API · not mocked · local and docker only. Do not reload the page between the two visits: the point is the tab switch.

#### organiser should see the units and money of each size among the best sellers

- Covers: `#6023`
- Oracle: the seeded paid orders' lines in the orders list (`GET /api/v1/order/admin`), summed per product and size by the test for this year. Not a calculation shared with the app.
- Steps:
  1. Given the test dataset's paid orders this year (setup)
  2. When the organiser opens the Dashboard tab and picks "This year"
- Expected results:
  - Then a best seller's row shows each size it sold with its units and the money those units took
  - And the row's units and money are the sums of its sizes
- Why: the organiser reorders by size; a total per product alone does not say which size sold.

Test design: UI · @acceptance @merch-on @local-sign-in · reads the seeded paid orders; makes none (the suite cannot pay) · not mocked · local and docker only. Find the row by a product name from the seeded orders; never assert the table's length.

#### organiser should see every admin tab on a phone

- Covers: `#6022`, `#8005`
- Oracle: the tab names (the admin area's Overview, Competitions, Shop and Dashboard, with both features on; the Shop admin's own Products, Orders and Settings) and the viewport width.
- Steps:
  1. Given a phone-sized screen, 320 and 375 pixels wide (setup)
  2. When the organiser opens the admin area's Dashboard tab
  3. And then the Shop tab
- Expected results:
  - Then on each page every tab is visible within the screen
  - And neither page scrolls sideways
- Why: the organiser checks sales on the move; a tab cut off at the screen's edge cannot be reached by touch.

Test design: UI · @acceptance @merch-on @local-sign-in · no data · not mocked. Assert `document.documentElement.scrollWidth <= window.innerWidth` and each tab's bounding box inside the viewport. Found by browser QA on 2026-12-02, when the dashboard was a fourth Shop admin tab and the strip was 376 px wide; the dashboard has since moved to the admin area's own tab, so the admin area's tab bar now holds four.

#### client should receive dashboard totals that match the orders list for the same day

- Covers: `#6022`
- Oracle: the organiser's orders list (`GET /api/v1/order/admin`, every page): orders whose `paidAt` falls on today's Irish date, and refunds whose `refund.completedAt` does. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on (setup)
  2. When a client signed in as the organiser asks for today's dashboard
  3. And reads every page of the orders list
- Expected results:
  - Then the dashboard's orders equal the count of orders paid today
  - And its money taken equals their totals, its refunded the amounts of refunds completed today, and its net the one less the other
- Why: FR-026 and SC-005; figures that disagree with the list the organiser fulfils from cannot be trusted for the books.

Test design: API · @acceptance @merch-on @local-sign-in · organiser token from the local sign-in · no data of its own · not mocked. Read the dashboard and the list back to back; another test that pays or refunds an order in between makes them differ, so retry once on a mismatch before failing. Parse the response with the regenerated Zod schema for `DashboardDto`.

#### client should get a validation error for a custom period <case>

- Covers: `#6022`
- Oracle: the app's STC overlay (400 `urn:bjjeire:bad-request`). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on (setup)
  2. When a client signed in as the organiser asks for the dashboard with <case>
- Expected results:
  - Then the response is a bad-request problem document
- Why: a period with no end, or one that ends before it starts, has no honest total.

Test design: API · @acceptance @merch-on @local-sign-in · data-driven over `no dates` (`period=CUSTOM`), `only a from date` (`period=CUSTOM&from=2026-05-01`), `from after to` (`period=CUSTOM&from=2026-05-02&to=2026-05-01`) and `an unknown period` (`period=FOREVER`) · no data · not mocked. Assert with `expectProblem` (400, `ProblemType.BadRequest`), never the `detail` wording.

#### client should be refused the sales dashboard without signing in

- Covers: `#6025`
- Oracle: the app spec (only the organiser sees the dashboard) and `urn:bjjeire:unauthorized`. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client asks for today's dashboard without a token
- Expected results:
  - Then the response is an unauthorised problem document
- Why: the dashboard holds the shop's takings; a route that answered without a token would publish them.

Test design: API · @acceptance @merch-on · `GET /api/v1/order/admin/dashboard?period=TODAY` · no data · not mocked. Assert with `expectProblem` (401, `ProblemType.Unauthorized`). The app's `DashboardIT` owns the refusals by role (403 for an account holder or a reader).

#### visitor should see the organiser sign-in when opening the dashboard without signing in

- Covers: `#6025`
- Oracle: the app spec (the shop admin is behind the organiser sign-in).
- Steps:
  1. Given the merch shop is switched on and nobody is signed in
  2. When a visitor opens `/admin/dashboard`
- Expected results:
  - Then they are asked to sign in as the organiser
  - And no sales figure or stock row is shown
- Why: takings and stock are the organiser's alone.

Test design: UI · @acceptance @merch-on · no data · not mocked. Assert that no request to `/api/v1/order/admin/dashboard` is made (`page.on('request')`).

### Seeded shop states (`#4003`, `#6001`, `#6002`, `#6004`, `#6014`, `#6018`, `#6021`, `#6024`, planned 2026-12-02)

The app repo's test dataset gained these on 2026-12-02 (`bjjeire-java/seeder/data-test/`; `SeederIT.shouldSeedEveryShopStateTheAcceptanceSuiteCannotCreate` pins them). Add each to `seeded.ts` as it is automated:

- **Stores:** 17 more published stores (`acce77500000000000000006`–`…022`), 21 seeded in all, every new name sorting after "Emerald Kimonos". A stack also holds the real directory stores (27 on the local stack), so the totals vary. "Youghal Gi Works" (`acce77500000000000000022`) sorts last by name and lands on the last page of the directory. The page size is baked into each image (`VITE_APP_PAGE_SIZE`), so find the last page from the pager, never assume its number or how many stores share it.
- **Products:**
  - "Founders T-Shirt" (`founders-t-shirt`, published, S, M and L all 0): wholly sold out.
  - "Grappling Shorts" (`grappling-shorts`, published, three distinct photos; XS 1, S 8, M 15, L 15, XL 6, XXL 5): either side of the low-stock line.
  - "Archived Rashguard" (`archived-rashguard`, hidden, M 3).
  - "Women's Harp Rashguard" (`womens-harp-rashguard`, draft, no photo).
- **Orders**, numbered `BJE-20261201-*`, with times relative to the seed run (re-seed before a run that reads them):
  - `DSPTCH`: dispatched five days ago, tracking `AN123456789IE`; the buyer's account.
  - `RFNDED`: refunded in full three days ago; the buyer's account.
  - `RFFAIL`: refund failed ("refund pending"); a guest order under the buyer's email, Belfast address.
  - `SENDAA` (buyer's account) and `SENDBB` (guest): paid in the last two hours, waiting to be sent.
  - `LATEPD`: paid after its hold ended; its automatic refund failed ("Paid late").
  - `ABNDND`: never paid ("Not paid").
- **Account:** `buyer@acceptance.bjjeire.test` (Niamh Ní Dhónaill), through the local account sign-in, owns `DSPTCH`, `RFNDED` and `SENDAA` and matches `RFFAIL` by email.

These records are shared by every run: assert them, never change them. Dispatching or refunding `SENDAA` or `SENDBB` would change them for every later test, so those journeys stay under Held.

#### visitor should see a product marked "Out of stock" on Shop when none of its sizes can be bought

- Covers: `#6001`
- Oracle: the seed file `acceptance-products.json` (Founders T-Shirt: S, M and L at 0) and the app spec (the card is marked when no size can be bought).
- Steps:
  1. Given merch is switched on (setup)
  2. When a visitor opens Shop
- Expected results:
  - Then the Founders T-Shirt card is shown, marked "Out of stock"
  - And the Harp Rashguard card, with only XL sold out, is not marked
- Why: a shopper who opens a product they cannot buy in any size has been misled by the card.

Test design: UI · @acceptance @merch-on · `SEEDED_PRODUCT_FOUNDERS_T_SHIRT` (to add) · not mocked · default seed. Replaces the T4-only note under the merch section's intro: the positive mark now has seeded data.

#### visitor should see every size of a wholly sold-out product marked sold out and be unable to add it to the basket

- Covers: `#6002`
- Oracle: the seed file (Founders T-Shirt, S, M and L at 0).
- Steps:
  1. Given merch is switched on (setup)
  2. When a visitor opens the Founders T-Shirt's page
- Expected results:
  - Then S, M and L are each marked sold out
  - And no size can be chosen and nothing can be added to the basket
- Why: an order for stock that does not exist is a refund and an apology.

Test design: UI · @acceptance @merch-on · seeded product · not mocked · default seed.

#### visitor should see each of a product's photos on its page

- Covers: `#6002`
- Oracle: the seed file (Grappling Shorts names three distinct photo hashes, in order).
- Steps:
  1. Given merch is switched on (setup)
  2. When a visitor opens the Grappling Shorts' page
- Expected results:
  - Then three photos are shown, in the seeded order, each loaded
- Why: the organiser adds several photos to show the front, the back and the fit; a page showing only the first hides them.

Test design: UI · @acceptance @merch-on · seeded product · not mocked · default seed. Compare each `img` source's hash with the seed file's `photos`, and check `naturalWidth > 0`.

#### visitor should see "Product not found" when opening a hidden product's address

- Covers: `#6002`, `#6014`
- Oracle: the seed file (Archived Rashguard is hidden).
- Steps:
  1. Given merch is switched on (setup)
  2. When a visitor opens `/shop/products/archived-rashguard`
- Expected results:
  - Then "Product not found" is shown with a way back to Shop
  - And the product is not among the merch on Shop
- Why: a hidden product is off sale; an old link must not sell it.

Test design: UI · @acceptance @merch-on · seeded product · not mocked · default seed. Unlike "visitor should see "Product not found" … not on sale", this needs no product of its own.

#### organiser should see the hidden and draft products in the products list with their status

- Covers: `#6013`, `#6014`
- Oracle: the seed file (Archived Rashguard hidden, Women's Harp Rashguard a draft).
- Steps:
  1. Given the organiser is signed in (setup)
  2. When the organiser opens the shop admin's Products tab
- Expected results:
  - Then Archived Rashguard is listed as hidden, with a way to show it again
  - And Women's Harp Rashguard is listed as a draft
- Why: the organiser manages every product from this list; one missing from it is stock they cannot sell or remove.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded products · not mocked · default seed. Read only: do not publish or show either product.

#### organiser should see a dispatched order with its tracking reference, and a refunded one, in the orders list

- Covers: `#6018`
- Oracle: the seed file `acceptance-order-states.json` (`BJE-20261201-DSPTCH`, tracking `AN123456789IE`; `BJE-20261201-RFNDED`, refund completed).
- Steps:
  1. Given the organiser is signed in (setup)
  2. When the organiser opens the Orders tab and shows only dispatched orders
  3. And then only refunded orders
- Expected results:
  - Then `DSPTCH` is listed as "Dispatched" with "Tracking: AN123456789IE"
  - And `RFNDED` is listed as "Refunded" with "Refund completed"
  - And neither offers "Mark dispatched"
- Why: the organiser answers "where is my order?" from this list.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded orders · not mocked · re-seeded stack. Find the rows by number; never assert the list's length or first row.

#### organiser should see a refund Stripe could not complete as "refund pending" and a late payment as "Paid late"

- Covers: `#6021`
- Oracle: the seed file (`BJE-20261201-RFFAIL`: refund `FAILED`; `BJE-20261201-LATEPD`: expired, paid, automatic refund `FAILED`).
- Steps:
  1. Given the organiser is signed in (setup)
  2. When the organiser shows only orders whose refund is pending or failed
  3. And the organiser opens the admin overview
- Expected results:
  - Then `RFFAIL` is listed as "Refunded" with "Refund pending: Stripe could not complete it", and offers "Retry refund"
  - And `LATEPD` is listed as "Paid late" with the same refund note
  - And the admin overview counts at least these two as refunds to settle
- Why: a refund that silently failed is a customer who paid and got nothing; the organiser must see it to resolve it.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded orders · not mocked · re-seeded stack. Do not press "Retry refund": the retry would reach Stripe test mode with no payment behind it and change the order's attempt count. The overview count is "at least 2", because the stack may hold others. The refund note is matched by its leading sentence "Refund pending: Stripe could not complete it" (a substring match); the app's full note continues with a second sentence ("Resolve it by hand or retry.") that no spec states, so the test must not assert it. The overview is read on `/admin` after the list checks, so open it in its own step.

#### organiser should see seeded stock either side of the low-stock line, including hidden and draft products

- Covers: `#6024`
- Oracle: the seed file (Grappling Shorts XL 6, XXL 5; Founders T-Shirt all 0; Archived Rashguard M 3; Women's Harp Rashguard XS 5, S 5) and the app spec (5 or fewer is low).
- Steps:
  1. Given the organiser is signed in (setup)
  2. When the organiser opens the admin area's Dashboard tab
- Expected results:
  - Then Grappling Shorts XL shows 6 and "In stock", and XXL 5 and "Low"
  - And every Founders T-Shirt size shows 0 and "Sold out"
  - And Archived Rashguard and Women's Harp Rashguard are listed with their stock
- Why: the boundary at 5 decides what the organiser reorders; hidden and draft stock is still stock.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded products · not mocked · default seed. An unpaid checkout another test left may hold seeded stock; Grappling Shorts and Founders T-Shirt are not used by any checkout block, so keep it that way.

#### visitor should find the store that sorts last on the last page of the directory

- Covers: `#4003`
- Oracle: the seed's store names (Youghal Gi Works sorts last of the seeded stores) and the app spec (stores ordered by name, paged).
- Steps:
  1. Given the directory has more stores than one page holds (setup)
  2. When a visitor opens Shop and goes to the last page of the directory
- Expected results:
  - Then the page count shows more than one page
  - And Youghal Gi Works is listed on the last page
  - And Youghal Gi Works is not listed on the first page
- Why: a pager that drops the last page hides stores from visitors.

Test design: UI · @acceptance · seeded stores · not mocked · default seed. Assert Youghal on the last page first, then return to the first page (a pager control, not a reload) and assert it is absent there; the absence check is the last expected result so it runs after paging. Read the page count from the pager, never assume 2. Another store added on an environment can sort after Youghal; if so, assert it is on the last page or the one before. Replaces the Rejected note "the directory pager needs more than 20 stores".

#### visitor should stay on the same page of stores after reloading

- Covers: `#4003`
- Oracle: the store the test saw on the page it opened.
- Steps:
  1. Given the directory has more than one page (setup)
  2. When a visitor goes to the second page of the directory
  3. And reloads the page
- Expected results:
  - Then the address still names page 2
  - And the same stores are shown as before the reload
- Why: a shared or reloaded link that falls back to page 1 loses the visitor's place.

Test design: UI · @acceptance · seeded stores · not mocked · default seed. The app's `shop-page.integration.test.tsx` owns the query-string mechanics; this block proves it end to end once.

#### visitor should keep seeing the merch while paging the store directory

- Covers: `#6004`
- Oracle: the seeded products.
- Steps:
  1. Given merch is switched on and the directory has more than one page (setup)
  2. When a visitor goes to the next page of the directory
- Expected results:
  - Then the merch section still shows the seeded products above the directory
- Why: paging the directory must not take the shop's own goods away.

Test design: UI · @acceptance @merch-on · seeded products and stores · not mocked · default seed. Was Rejected for lack of a second page; the seed now has one.

### Basket limits, persistence and delivery contract (planned 2026-11-23, slice 3)

Probed on the Docker stack with every flag on: `GET /api/v1/order/delivery` answers 200 with no token, body
`{deliveryFeeCents: 0, currency: "EUR", countries: ["IE", "GB-NIR"]}`; `GET /api/v1/product/photo/<hash>` answers 200
`image/png` with `cache-control: max-age=31536000, public, immutable`; `GET /api/v1/order/admin` answers 401 without a token.
Rules from `specs/stc/shop/spec.md` § `#6005`: a line holds at most 10, the basket at most 20, never more than is available.
The seeded rashguard has S 10, M 10, L 8 available. No test claims these blocks yet.

#### visitor should not be able to put more of a size in the basket than is available

- Covers: `#6005`
- Oracle: the seeded rashguard's size L, 8 available (below the line cap of 10). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. And the visitor's basket holds one of size L of the seeded rashguard
  3. When the visitor raises its quantity as far as the basket allows
- Expected results:
  - Then the quantity stops at 8
  - And the control to raise it further is disabled
  - And the line total is eight times the price
- Why: a basket that accepts more than is in stock promises a sale the shop cannot fill.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard`, size L · not mocked · default seed. Raise via the quantity control, not by writing `localStorage`; the seeded stock is never changed by any scenario, so 8 is stable. Do not also assert the 10-line cap in the UI; the API block below owns it.

#### visitor should still have their basket after reloading the page

- Covers: `#6005`
- Oracle: the seeded rashguard and the item the test adds. The basket is kept in this browser.
- Steps:
  1. Given the merch shop is switched on
  2. And the visitor has added an in-stock size of the seeded rashguard to the basket
  3. When the visitor reloads the page
  4. And opens the basket
- Expected results:
  - Then the basket lists the rashguard in that size with a quantity of 1
  - And the basket icon in the navigation shows 1 item
- Why: a shopper who loses the basket when a tab refreshes will not rebuild it.

Test design: UI · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · default seed. Each test has its own browser context, so the stored basket never leaks between tests. Add through the product page.

#### visitor should see an empty basket with a way back to Shop when nothing has been added

- Covers: `#6005`
- Oracle: the app spec (the basket is empty until something is added). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor with an empty basket opens the basket address
- Expected results:
  - Then the page says the basket is empty
  - And it offers a link back to Shop, which leads to `/shop`
  - And no checkout control is offered
- Why: a visitor who follows a stale basket link must not meet a blank page or a pay button with nothing to pay for.

Test design: UI · @acceptance @merch-on · no data · not mocked · default seed. Not probed live (the browser seed pins `Merch` off, so the merch screens redirect); the generator confirms the copy and the test ids (`basket-*`) when rehearsing, and asserts by role and test id, not copy where it varies.

#### client should be refused a checkout whose quantities are out of bounds <case>

- Covers: `#6005`
- Oracle: the app's STC overlay `#6005` (`POST /api/v1/order` refuses a quantity of 0 with 400 and more than the basket cap with 409 `basket-too-large`). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client with no token starts a checkout for <case> of the seeded rashguard to an Irish address
- Expected results:
  - Then the checkout is refused
  - And no payment page is returned
- Why: the browser basket is only a convenience; the server must stop an oversized or empty order that someone sends by hand.

Test design: API · @acceptance @merch-on · data-driven over `a quantity of 0` (400 validation error) and `21 of one size` (409 `urn:bjjeire:basket-too-large`) · seeded `harp-rashguard` (id from a GET by slug, size `S`) · not mocked · nothing is held (both are refused before any stock is taken). Assert through `expectProblem` (status and `type`), never on `detail`. The exact `type` for the 400 and the request body shape are not probed live; the generator confirms them against the OpenAPI contract first. If the contract needs a delivery address in the body, use the Irish one from the delivery-refusal block above, which proves the address is accepted first.

#### client should receive the delivery fee and the countries the shop delivers to

- Covers: `#6006`
- Oracle: the app spec ("The Republic of Ireland and Northern Ireland only, for one flat fee per order") and the slice-3 note that delivery is free until slice 4. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client requests the delivery fee without a token
- Expected results:
  - Then the fee is zero euro
  - And the shop delivers to the Republic of Ireland and Northern Ireland and nowhere else
- Why: the checkout page's "free delivery" and its country list both come from this one answer.

Test design: API · @acceptance @merch-on · no data · not mocked · default seed. `GET /api/v1/order/delivery`: assert `currency` `EUR` and `countries` equal to exactly `IE` and `GB-NIR` (as a set). Assert the fee as `0` only while slice 4 has not shipped; when the organiser's fee screen lands, change the oracle to the fee the test sets (it must then create and restore its own value), and never assert a stale `0`. Needs a Zod schema from the generated contract if it exports one; otherwise parse with a local `z.object` in `src/api/features/stores/`.

#### client should receive a product photo as a long-lived image

- Covers: `#6002`
- Oracle: the seeded rashguard's photo hash read from its product page, and the app spec ("Product photos are never cropped", so served as uploaded). Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a client requests the seeded rashguard's photo
- Expected results:
  - Then the response is an image
  - And the image may be cached for a year without revalidating
- Why: photos are the heaviest thing on Shop; a photo answered without a long cache makes every visit re-download them.

Test design: API · @acceptance @merch-on · seeded `harp-rashguard` (hash taken from `photos[0]` of `GET /api/v1/product/harp-rashguard`, never hard-coded) · not mocked · default seed. Observed: 200, `content-type: image/png`, `cache-control: max-age=31536000, public, immutable`. Assert `content-type` starts `image/` and `cache-control` contains `immutable` and `max-age=31536000`; do not pin the byte length. The not-found photo case is owned by the existing "client should get not found for <resource>" block.

### Merch and the directory switched apart (`#6026`, `#6028`, planned 2026-11-28, US7)

Behaviour: `bjjeire-java/specs/features/shop.md` User Story 9 and `specs/stc/shop/spec.md` § `#6026`, `#6028`.
Shop and its navigation entry are there while either the `Stores` or the `Merch` switch is on. With only `Merch` on,
Shop shows the merch section with no directory; this deliberately differs from Competitions (`#3015`). The
merch-off basket and product blocks above already cover the rest of `#6026`'s visitor half. `#6027` (nothing a
browsing visitor did changed) gets no block here: the existing gyms, events, competitions, store directory and
registration suites own it, and run unchanged with `Merch` on or off. No test claims this block yet.

#### visitor should not reach the shop admin while merch is switched off

- Covers: `#6026`
- Oracle: ADR-0016 and the app's STC overlay `#6026` (every merch address, `/admin/shop` included, lands on the default page).
- Steps:
  1. Given the merch shop is switched off
  2. When a visitor opens the shop admin address directly
- Expected results:
  - Then no shop admin screen is shown
  - And no sign-in is asked for
- Why: an organiser screen that rendered, or asked for sign-in, before launch would tell anyone that the shop exists and where its back office is.

Test design: UI · @acceptance · the default `Merch` flag (off) · not mocked · creates nothing. Same flag handling as "visitor should see only the store directory on Shop while merch is switched off". Assert the admin tabs are absent and no sign-in prompt appears, not a particular landing page.

#### visitor should see Shop with only BJJ Éire merch while the store directory is switched off

- Covers: `#6028`
- Oracle: the app's STC overlay `#6028`. Not a calculation shared with the app.
- Steps:
  1. Given the store directory is switched off and the merch shop is switched on
  2. When a visitor chooses Shop in the navigation
- Expected results:
  - Then the Shop page shows the "BJJ Éire merch" section with the seeded products
  - And there is no store directory and no store search
  - And the address is `/shop`
- Why: the owner can retire the directory without taking the shop down; a Shop entry that vanished with the directory would hide the merch too.

Test design: UI · @acceptance @merch-on · seeded products · not mocked · default seed. Needs a stack started with `FEATURE_STORES=false` and `FEATURE_MERCH=true`: read `/api/v1/featureflag` first and skip, with the reason, unless it reports `Stores: false` and `Merch: true`. Prove the directory is absent with the store search's test id, and the merch section with a seeded product name as the positive control.

#### visitor should land on Shop from an old Stores link while only merch is switched on

- Covers: `#6028`
- Oracle: the app's STC overlay `#6028` (an old `/stores` link still reaches Shop).
- Steps:
  1. Given the store directory is switched off and the merch shop is switched on
  2. When a visitor follows an old Stores link
- Expected results:
  - Then they land on the Shop page at `/shop`
  - And it shows the "BJJ Éire merch" section
- Why: bookmarks and old links to Stores keep working however the switches are set.

Test design: UI · @acceptance @merch-on · seeded products · not mocked · default seed. Same flag handling as the scenario above.

#### visitor should not load the store directory while pointing at Shop with only merch switched on

- Covers: `#6028`
- Oracle: the app's STC overlay `#6028` (no `GET /api/v1/store` request, even when the Shop entry is hovered or focused).
- Steps:
  1. Given the store directory is switched off and the merch shop is switched on
  2. When a visitor points at, or tabs to, Shop in the navigation, on a wide screen and in the phone menu
  3. And points at Competitions in the navigation
  4. And opens Shop
- Expected results:
  - Then no request is made for the store directory
  - And pointing at Competitions still loads the competitions list ahead of the click
  - And Shop shows the "BJJ Éire merch" section
- Why: a switched-off directory that still loads in the background costs the visitor data and keeps serving stores the owner took off the site.

Test design: UI · @acceptance @merch-on · seeded products · not mocked · default seed. Same flag handling as the scenario above. Record requests with `page.on('request')` and assert none matches `/api/v1/store`. The Competitions step is the positive control: it must see `GET /api/v1/competition`, so the test cannot pass on a build whose nav prefetches nothing at all. Start each case from a fresh load: a prefetched list is cached for 30 s, so a hover followed by a Tab in one load proves nothing about the Tab. Found by app-repo QA on 2026-11-28 (the nav's hover and focus prefetch requested stores) and confirmed fixed in the browser the same day; the app's `route-prefetch.unit.test.ts` owns the rule.

### Merch accessibility (`#6001`, `#6002`, planned 2026-11-28)

Gap left by the sections above: the merch screens have no axe check (the route sweep in
`tests/accessibility/routes.a11y.acceptance.spec.ts` loads Shop with `Merch` pinned off). Both blocks below are
covered by `stores-merch.a11y.acceptance.spec.ts`.

#### visitor should find no accessibility violations on the merch section when opening Shop with merch on

- Covers: `#6001`
- Oracle: the WCAG 2.1 A and AA rules axe checks, on Shop with the seeded rashguard listed. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens Shop
- Expected results:
  - Then the merch section shows no accessibility violations
- Why: the product grid and photos are new surfaces that the existing Shop sweep, which runs with merch off, never reaches.

Test design: A11y · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · default seed · in `tests/features/stores/stores-merch.a11y.acceptance.spec.ts`. Use the suite's axe helper as `tests/accessibility/routes.a11y.acceptance.spec.ts` does, scanning after the merch card is visible. The scan runs before leaving Shop.

#### visitor should find no accessibility violations on the seeded rashguard's product page

- Covers: `#6002`
- Oracle: the WCAG 2.1 A and AA rules axe checks, on the seeded rashguard's product page. Not a calculation shared with the app.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens the seeded rashguard's product page
- Expected results:
  - Then the product page shows no accessibility violations
- Why: the photos and size picker are new interactive surfaces that no existing sweep reaches.

Test design: A11y · @acceptance @merch-on · seeded `harp-rashguard` · not mocked · default seed · in `tests/features/stores/stores-merch.a11y.acceptance.spec.ts`. Scan once with the sizes shown. The basket and checkout forms are not added here: one journey each for the sale-critical screens is enough, and the app's integration tests own field-level labelling.

## Held for a product decision

Basket and guest checkout (slice 3, planned 2026-11-23). These need a payment completed on Stripe's hosted Checkout,
which the suite cannot drive (`competitions.md` F26). Lower tiers own them: the app's `OrderWebhookIT`,
`AccountOrderIT` and `checkout-complete-page.integration.test.tsx`, with the recording Stripe fake. Unblock with a way to complete a
test-mode payment from the suite (Stripe's test helpers, or a signed test event sent to the shop webhook).

- **shopper should get a confirmed order and a receipt after paying** (`#6007`): stock of each size goes down by the quantity bought, and one mail lists the items, the amount paid, the delivery address and "View your order", which leads to the order in the account.
- **shopper should be charged nothing and see the stock back on sale after leaving the payment page** (`#6008`): the order shows "Not paid" with "Back to basket" once Stripe expires the session; until then "Return to payment" reopens the same page.
- _Withdrawn 2026-11-29_: **shopper should see their order's items, amount paid, delivery details and status from the link in their receipt** (`#6011`). Replaced by the account's orders ([accounts.md](accounts.md), `#7009`), which the seeded paid order covers without a Stripe payment.

Organiser fulfils orders (slice 4, planned 2026-11-28). These need a paid order, so the same blocker applies.
Since 2026-12-02 the seed holds paid orders in every state (see "Seeded shop states"), and their read-only views are
planned there. These stay held because each one changes an order, and a seeded order is shared by every run (data
policy). Unblock with a paid order a test can create for itself (a signed test event sent to the shop webhook), or an
owner decision that one test may change a seeded order and the stack is re-seeded before each run. Lower
tiers own them: the app's `OrderAdminIT`, `OrderRefundWebhookIT` and `admin-shop-orders.integration.test.tsx`.

- **organiser should mark a paid order dispatched with a tracking reference and the shopper should be emailed** (`#6019`): the order shows "Dispatched" with the tracking reference, and one mail with it reaches the shopper (Mailpit on the local stack).
- **organiser should cancel a paid order with a full refund, see its stock back on sale, and the shopper should be emailed** (`#6020`): needs Stripe test mode to refund a real test payment.
- **organiser should be warned that the goods left before refunding a dispatched order, and its stock should stay out** (`#6020`).
- **organiser should see a refund Stripe could not complete as "refund pending" and retry it** (`#6021`): needs Stripe to fail a refund; owned by `OrderAdminIT` and `OrderRefundWebhookIT` with the recording Stripe fake.

## Rejected

- `visitor should see stores ordered by name` · Why not: API scenario 2 owns ordering;
  the UI renders API order.

Recommendations for `bjjeire-java` (not T6; planned 2026-11-28):

- `#6014` publish refused without a photo · T1 `ProductRulesTest` / T2 `ProductAdminIT.shouldRefuseToPublishWithoutAPhoto` / T4 `admin-shop-products.integration.test.tsx` · Why not T6: every assertion is owned below (the rule, the 409 `product-not-publishable` with the anonymous 404, and the explanation shown), and the SPA showing a problem `detail` is shared by every organiser refusal. #6014's real T6 journey is the existing block "organiser should publish a product so visitors see it, and hide it so they no longer do", which has no test yet.
- `#6015` (price change applies to new checkouts, and an order keeps its price) · T2 `ProductAdminIT`, `OrderIT` · Why not T6: the app's Acceptance Coverage lists it as lower tiers only ("a service rule"); the public read after a price edit is one API call, and the order half needs a paid order the suite cannot create.
- `#6024` stock-status threshold · T3 dashboard stock-status unit test in bjjeire-java · Why not T6: a threshold rule; only the extra point-by-point checks (XS 1 and any further boundary points) belong below T6, while XL 6 "In stock" and XXL 5 "Low" in scenario 38 prove the marks once at T6.
- `#6013` field rules (name up to 80 characters, address name 3 to 60 characters and not `admin` or `photo`, price between €1 and €1,000, description up to 2,000, photos JPEG/PNG/WebP up to 5 MB and six per product) · T1 `ProductRulesTest`, T3 `product-form.unit.test.ts`, T2 `ProductAdminIT`, `ProductPhotoUploadIT` · Why not T6: every boundary and every refused value is a validation rule, not a journey; the T6 block saves one valid draft.
- `#6016` stock guards (`stock-below-held`, `size-has-holds`, a write from a stale version) · T2 `ProductAdminIT` · Why not T6: they need unpaid holds and concurrent edits; the T6 block proves only that zero stock reads as sold out.
- `#6009` simultaneous last-item purchases and `#6021` refund failure · T2 `OrderConcurrencyIT`, `StockLedgerIT`, `OrderRefundWebhookIT` · Why not T6: a concurrency rule and a stubbed payment provider; the app's own list marks both lower tiers only.
- `#6004` "move between its pages" half (paging the directory leaves the merch section as it is) · T4 `shop-page-merch.integration.test.tsx` · Why not T6: the directory pager needs more than 20 stores, and seeding them only to page the UI is data for its own sake (see the paging note under "Directory seed cases"); the search half is already a T6 block. _Superseded 2026-12-02_: the seed now has a second page; planned under "Seeded shop states".
- Exploration candidates rejected 2026-12-02 (`specs/exploration/2026-10-31-stores-review.md`):
  - A store with no safe website shows "Website Unavailable" (`javascript:` and `data:` blocked, bare domain gets `https://`) · T3 `StoreCard` unit test · none · Why not T6: field-by-field card rendering of hostile DTO values; no seeded store has one, and a mock would test the component, not the journey.
  - The same page of stores after reloading · T4 `shop-page.integration.test.tsx` · `#4003` · Why not T6: the directory has one page on every environment's seed, so there is no second page to reload on; query-string mechanics are T4. _Superseded 2026-12-02_: the seed now has a second page; the T4 test exists and one T6 journey is planned under "Seeded shop states".
  - A store's description on its card, and reaching a store's website from its card · none · none · Already asserted by UI 1 and the phone block (name, description, website link) and by the Burren Mats block (link target); a further block would repeat them.
- Basket caps of 20 lines and of 10 per line · T3 `basket.unit.test.ts`, T2 `OrderIT` · Why not T6: arithmetic at a boundary; the T6 blocks prove the available-stock cap once and the server refusal once.

## Findings

- **F2 (guarded)**: one long unbroken word pushed the whole page sideways on a phone.
  Source: `specs/exploration/2026-10-31-stores-review.md`. Guarded by scenario UI 9.
- **F1, F3–F5**: see the same report (F1 resolved 2026-10-31; F3 is the shared header,
  tracked in the gyms report; F4 and F5 are copy and heading findings for the app repo).
