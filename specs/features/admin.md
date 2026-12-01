# Acceptance spec: Admin

**App spec**: `bjjeire-java/specs/features/admin.md` (overlay: `bjjeire-java/specs/stc/admin/spec.md`)
**Requirements**: `bjjeire/requirements` · admin epic (`#8001`–`#8006`, provisional: the epic and issues do not exist in GitLab yet; replace these ids when they do)
**Slice**: `tests/features/admin/` · `src/ui/pages/admin/` · `src/api/features/admin/`
**Seeded**: none of its own; reads the competition and shop seed
**Agent seed**: `tests/agents/seed.spec.ts`
**Status**: living · **Reconciled**: 2026-11-30

The organiser has one admin area at `/admin`: one organiser sign-in, an overview of what needs doing, and a tab for
each part they manage that is switched on (Competitions while BJJ Éire competitions are on, Shop while merch is on).
The header's "Admin" link is its only entry, shown only where the organiser is signed in. The existing screens at
`/admin/competitions` and `/admin/shop` are its tabs and keep their addresses. The app's tests own the counts against
seeded states, every flag combination of the tabs, and the summary routes' refusal of other callers; this suite
proves the organiser's journey through the real stack.

## Coverage

| Criterion | Owned by                                                                                                                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#8001`   | App repo (T4 routes, both flags off); planned UI below                                                                                                                                            |
| `#8002`   | App repo (T3 navigation); planned UI below                                                                                                                                                        |
| `#8003`   | App repo (T2 counts and filters, T4 overview); planned UI below                                                                                                                                   |
| `#8004`   | App repo (T4, including the silent Microsoft restore of a bookmark and that signing out stops it); planned UI below for the local sign-in. No Microsoft scenario here: the stack signs in locally |
| `#8005`   | App repo (T4, each flag combination). No scenario here: one stack runs one flag set                                                                                                               |
| `#8006`   | App repo (T2 summary routes refuse anonymous, account and reader callers; T4); planned UI below                                                                                                   |

## Scenarios

### UI

1. organiser should see the Admin link in the header once signed in · `#8002`
2. organiser should reach the admin area from the menu on a phone, with the header still fitting · `#8002`
3. organiser should see what needs doing, each count linking to the list it counts · `#8001`, `#8003`
4. organiser should land on competitions open for sign-up when following that count · `#8003`
5. organiser should open the Shop tab from the overview without signing in again · `#8004`
6. organiser should open the Competitions tab from the overview without signing in again · `#8004`
7. organiser should return to the overview from a tab without signing in again · `#8004`
8. organiser should stay signed in when opening a tab by its address and reloading · `#8004`
9. organiser should be asked to sign in again on the overview after signing out · `#8004`
10. organiser should be asked to sign in again on the Shop tab after signing out · `#8004`
11. organiser should be asked to sign in again on the Competitions tab after signing out · `#8004`
12. account holder should see only the organiser sign-in when opening the admin area · `#8006`
13. visitor should see only the organiser sign-in when opening the admin area · `#8006`
14. organiser should see the admin overview and its tabs fit a phone screen · `#8003`
15. organiser should find no accessibility violations on the admin overview · `#8003`

## Constraints

- **Either flag.** The admin area exists while `BjjEireCompetitions` or `Merch` is on. Each scenario reads
  `/api/v1/featureflag` in its Given step. A tag (`@competitions-or-merch-on`, `@bjjeire-competitions-on` or `@merch-on`)
  excludes the test through config, from env vars (`BJJEIRE_COMPETITIONS_FLAG`, `MERCH_FLAG`), where the flag is off.
  The Given fails, naming those env vars, if the flag endpoint disagrees with them. Nothing skips at run time.
- **Local organiser sign-in.** Every scenario that signs in as the organiser uses the stack's local organiser sign-in
  and carries `@local-sign-in`. The route is `POST /api/v1/local-sign-in` with no body (the account holder's is
  `POST /api/v1/local-sign-in/account` with an email). Pressing the gate's Sign in button calls it and keeps the token in
  `sessionStorage` under `bjjeire.localOrganiserSession`; an account holder's lives under
  `bjjeire.localCompetitorSession`, so the two never open each other's pages. Sign-in lives in shared code, so the admin
  slice builds no helper of its own: the `organiser` fixture (in `@ui/fixtures` and `@api/fixtures`, on
  `signInLocalOrganiser` in `src/api/support/local-sign-in.ts`) provides the organiser, the `account` fixture provides
  an account holder, and `seedLocalSession` (`@ui/support`) starts a UI test signed in.
- **Flags in the browser.** The agent seed and the default fixtures pin `BjjEireCompetitions` and `Merch` off in the
  browser, so `/admin` lands on the default page. The admin slice's `adminTestConfig` pins both on, the way
  `merchTestConfig` does.
- **Counts are stable today.** No suite writes counted states: sign-up and order POSTs are refusal cases or aborted, and
  the admin routes are not cached. Still, no scenario asserts a fixed count; a count is compared with the total of the
  list it links to, read in the same test, as a guard. If a writer is ever added, the UI read must be bracketed by API
  reads before and after, and the count must fall between them.
- **Addresses.** Overview `/admin`. Its counts link to `/admin/shop?tab=orders&status=CONFIRMED`,
  `/admin/shop?tab=orders&refund=unsettled`, `/admin/competitions?open=true` and
  `/admin/competitions/awaiting-payment`. Test ids: `admin-*`.
- **Read-only.** These scenarios change nothing. Signing out ends only the test's own browser context.

## Planned

### One admin area for everything the organiser manages (`#8001`–`#8004`, `#8006`, planned 2026-11-29)

Behaviour: `bjjeire-java/specs/features/admin.md` User Story 1 and `bjjeire-java/specs/stc/admin/spec.md`.

#### organiser should see the Admin link in the header once signed in

- Covers: `#8002`
- Oracle: the app spec (`#8002`): an "Admin" link to `/admin` appears where the organiser is signed in, beside the account entry point.
- Steps:
  1. Given the environment reports BJJ Éire competitions or merch on
  2. And a visitor opens the home page
  3. When the visitor signs in as the organiser at `/admin`
  4. And returns to the home page
- Expected results:
  - Then before signing in the navigation had no Admin link
  - And after signing in the navigation shows an Admin link to `/admin`
- Why: without the link the organiser has to remember each admin address, which is what this feature replaces.

Test design: UI · @acceptance @local-sign-in · no data · not mocked · default seed. Check the visitor half before signing in, in the same context.

#### organiser should reach the admin area from the menu on a phone, with the header still fitting

- Covers: `#8002`
- Oracle: the app spec (`#8002`, "Header link"): below desktop width the Admin link is in the menu, and the header neither overlaps nor scrolls sideways.
- Steps:
  1. Given the environment reports BJJ Éire competitions or merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens the home page at phone width
  4. And opens the menu
- Expected results:
  - Then the page does not scroll sideways and the logo is clear of the controls
  - And the menu lists Admin leading to `/admin`
- Why: QA found the header link sitting on the logo at phone width and making every page scroll sideways.

Test design: UI · @acceptance @local-sign-in @mobile · no data · not mocked · default seed. Describe tags `@admin @ui @mobile` so it runs on the phone projects, as `stores-merch-phone.ui.acceptance.spec.ts` does; `@layout` would select the wide project, which has no phone viewport. Run at the phone project's own viewport: no `setViewportSize`, no resize, and open the menu at that width, so the Admin entry is checked where the phone shows it. Check the header fit with the shared polling helpers `expectNoSidewaysScroll` and `expectLogoClearOfControls`, not one-shot measurements, after the menu opens (the open menu must not push the page sideways).

#### organiser should see what needs doing, each count linking to the list it counts

- Covers: `#8001`, `#8003`
- Oracle: the organiser's own admin lists, read through the API in the same test: each overview count equals the `pagination.totalItems` of the list it links to (`GET /api/v1/order/admin?status=CONFIRMED`, `?refundStatus=PENDING&refundStatus=FAILED`, `GET /api/v1/bjjeire-competition/admin?openForSignUp=true`, `GET /api/v1/bjjeire-competition/admin/registration?status=AWAITING_PAYMENT`). The organiser token comes from `POST /api/v1/local-sign-in` (no body). The link addresses the test reads from each count come from the Constraints section ("Addresses").
- Steps:
  1. Given the environment reports BJJ Éire competitions and merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens `/admin`
- Expected results:
  - Then the admin area shows the tabs Overview, Competitions and Shop
  - And it shows a count for orders paid but not yet dispatched, refunds pending or failed, competitions open for sign-up, and sign-ups awaiting payment
  - And each count equals the total of the organiser's list it links to
  - And the competitions open for sign-up count is at least one, because `acceptance-open` is seeded open
- Why: a count that disagrees with its list sends the organiser looking for work that is not there, or hides work that is.

Test design: UI + API · @acceptance @local-sign-in @bjjeire-competitions-on @merch-on · no data · not mocked · default seed. Read each total just after the page shows its counts. Excluded by config, through the tags, where either flag is off; the Given fails, naming `BJJEIRE_COMPETITIONS_FLAG` and `MERCH_FLAG`, if the flag endpoint disagrees.

#### organiser should land on competitions open for sign-up when following that count

- Covers: `#8003`
- Oracle: the seeded open competition `acceptance-open`.
- Steps:
  1. Given the environment reports BJJ Éire competitions on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens `/admin`
  4. And follows the count of competitions open for sign-up
- Expected results:
  - Then the Competitions tab is open and says it shows competitions open for sign-up
  - And `acceptance-open` is listed
  - And no listed competition is a draft
- Why: a count that leads to the unfiltered list leaves the organiser searching by hand.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · no data · not mocked · default seed. `acceptance-open` is open only for about 30 days after the seed run, so a stale seed fails this block and the overview block's "at least one": reseed, do not loosen the assertion.

#### organiser should open the Shop tab from the overview without signing in again

- Covers: `#8004`
- Oracle: the app spec (`#8004`): one sign-in serves the whole area.
- Steps:
  1. Given the environment reports merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens `/admin`
  4. And opens the Shop tab
- Expected results:
  - Then the Shop screen is open
  - And the Shop tab is marked as the open tab
  - And the organiser sign-in is not shown
- Why: being asked to sign in on every screen is what made the separate admin pages tiresome.

Test design: UI · @acceptance @local-sign-in @merch-on · no data · not mocked · default seed. Shared `organiser` fixture (`@ui/fixtures`) with `seedLocalSession`, `adminTestConfig` pins both flags on. Screen `ADMIN_TAB_SCREENS.Shop`; absent gate `ADMIN_SIGN_IN.testId`; tab bar `ADMIN_TEST_IDS.tabs`. Open the tab by clicking it, not by address.

#### organiser should open the Competitions tab from the overview without signing in again

- Covers: `#8004`
- Oracle: the app spec (`#8004`): one sign-in serves the whole area.
- Steps:
  1. Given the environment reports BJJ Éire competitions on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens `/admin`
  4. And opens the Competitions tab
- Expected results:
  - Then the Competitions screen is open
  - And the Competitions tab is marked as the open tab
  - And the organiser sign-in is not shown
- Why: the Competitions tab is a different screen with its own admin data, and it must not ask again.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · no data · not mocked · default seed. Shared `organiser` fixture, `seedLocalSession`. Screen `ADMIN_TAB_SCREENS.Competitions`; gate `ADMIN_SIGN_IN.testId`; tab bar `ADMIN_TEST_IDS.tabs`. Click the tab, not the address. The block "land on competitions open for sign-up" ends on this tab through a count link and does not check the marked tab or the gate, so this is not a repeat.

#### organiser should return to the overview from a tab without signing in again

- Covers: `#8004`
- Oracle: the app spec (`#8004`): one sign-in serves the whole area.
- Steps:
  1. Given the environment reports BJJ Éire competitions or merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens a tab of a part that is on
  4. And opens the Overview tab
- Expected results:
  - Then the Overview screen is open
  - And the Overview tab is marked as the open tab
  - And the organiser sign-in is not shown
- Why: the way back to the counts is the organiser's most frequent move, and a lost session there sends them to sign in mid-task.

Test design: UI · @acceptance @local-sign-in · no data · not mocked · default seed. Shared `organiser` fixture, `seedLocalSession`; `adminTestConfig` pins both flags on. Pick the tab from the flag endpoint (Shop `ADMIN_TAB_SCREENS.Shop` if merch is on, else Competitions). The final screen is `ADMIN_TAB_SCREENS.Overview`; gate `ADMIN_SIGN_IN.testId`; tab bar `ADMIN_TEST_IDS.tabs`. The tag `@competitions-or-merch-on` excludes the test through config where both flags are off; the Given fails, naming `BJJEIRE_COMPETITIONS_FLAG` and `MERCH_FLAG`, if the flag endpoint disagrees.

#### organiser should stay signed in when opening a tab by its address and reloading

- Covers: `#8004`
- Oracle: the app spec (`#8004`): today's addresses still work and open inside the admin area.
- Steps:
  1. Given the environment reports merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens `/admin/shop` by its address
  4. And reloads the page
- Expected results:
  - Then the Shop screen is open inside the admin area
  - And the Shop tab is marked as the open tab
  - And the organiser sign-in is not shown
- Why: a bookmarked tab address that asks for sign-in again, or opens outside the tab bar, is the old separate-pages behaviour.

Test design: UI · @acceptance @local-sign-in @merch-on · no data · not mocked · default seed. Shared `organiser` fixture, `seedLocalSession`. Open with `gotoRoute` (`ADMIN_ROUTES.shop`), reload in the same page so `sessionStorage` survives. Screen `ADMIN_TAB_SCREENS.Shop`; "inside the admin area" is the tab bar `ADMIN_TEST_IDS.tabs`; gate `ADMIN_SIGN_IN.testId`.

#### organiser should be asked to sign in again on the overview after signing out

- Covers: `#8004`
- Oracle: the app spec (`#8004`): signing out from the admin area signs the organiser out of every address in it.
- Steps:
  1. Given the environment reports BJJ Éire competitions or merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. And the organiser signs out from the admin area
  4. When the organiser opens `/admin`
- Expected results:
  - Then only the organiser sign-in is shown, with no overview content
  - And the navigation no longer shows the Admin link
- Why: an organiser who signs out on a shared computer must not leave the counts open.

Test design: UI · @acceptance @local-sign-in @competitions-or-merch-on · no data · not mocked · default seed. Shared `organiser` fixture, `seedLocalSession`. Sign out by clicking `admin-sign-out`, then visit with `gotoRoute` in the same page that signed out: the session is in that page's `sessionStorage`, so a fresh page would show the gate anyway. The red run is skipping the sign-out click. Anchor the visit on a neutral mount (`main` or the route mounted), not on the gate, so the gate check lives only in the Then: gate `ADMIN_SIGN_IN.testId` visible; `ADMIN_TAB_SCREENS.Overview` absent; no Admin link in the navigation. Each Then can fail on its own. The tag excludes the test through config where both flags are off; the Given fails, naming `BJJEIRE_COMPETITIONS_FLAG` and `MERCH_FLAG`, if the flag endpoint disagrees.

#### organiser should be asked to sign in again on the Shop tab after signing out

- Covers: `#8004`
- Oracle: the app spec (`#8004`): signing out from the admin area signs the organiser out of every address in it.
- Steps:
  1. Given the environment reports merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. And the organiser signs out from the admin area
  4. When the organiser opens `/admin/shop`
- Expected results:
  - Then only the organiser sign-in is shown, with no shop content
- Why: an organiser who signs out on a shared computer must not leave the shop's orders open in another tab.

Test design: UI · @acceptance @local-sign-in @merch-on · no data · not mocked · default seed. Shared `organiser` fixture, `seedLocalSession`. Sign out by clicking `admin-sign-out`, then `gotoRoute` to `ADMIN_ROUTES.shop` in the same page that signed out (a fresh page would show the gate anyway; the red run is skipping the sign-out click). Anchor the visit on a neutral mount (`main` or the route mounted), not on the gate, so the gate check lives only in the Then. Gate `ADMIN_SIGN_IN.testId` visible; `ADMIN_TAB_SCREENS.Shop` absent. Each Then can fail on its own.

#### organiser should be asked to sign in again on the Competitions tab after signing out

- Covers: `#8004`
- Oracle: the app spec (`#8004`): signing out from the admin area signs the organiser out of every address in it.
- Steps:
  1. Given the environment reports BJJ Éire competitions on
  2. And the organiser is signed in with the local organiser sign-in
  3. And the organiser signs out from the admin area
  4. When the organiser opens `/admin/competitions`
- Expected results:
  - Then only the organiser sign-in is shown, with no competitions content
- Why: an organiser who signs out on a shared computer must not leave sign-ups and entrants' details open in another tab.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · no data · not mocked · default seed. Shared `organiser` fixture, `seedLocalSession`. Sign out by clicking `admin-sign-out`, then `gotoRoute` to `ADMIN_ROUTES.competitions` in the same page that signed out (the red run is skipping the sign-out click). Anchor the visit on a neutral mount (`main` or the route mounted), not on the gate, so the gate check lives only in the Then. Gate `ADMIN_SIGN_IN.testId` visible; `ADMIN_TAB_SCREENS.Competitions` absent. Each Then can fail on its own.

#### account holder should see only the organiser sign-in when opening the admin area

- Covers: `#8006`
- Oracle: the app spec (`#8006`): an account holder's sign-in never opens the admin area.
- Steps:
  1. Given the environment reports BJJ Éire competitions or merch on
  2. And an account holder signed in with a fresh account
  3. When the account holder opens `/admin`
- Expected results:
  - Then they see only the organiser sign-in
  - And no count, tab or admin data is shown
  - And the navigation shows no Admin link
  - And no request to `/api/v1/order/admin` or `/api/v1/bjjeire-competition/admin` was made
- Why: the admin area shows shoppers' emails and addresses; an account holder reaching it would be a data leak.

Test design: UI · @acceptance @local-sign-in · fresh `pw-<token>@example.test` account signed in through `POST /api/v1/local-sign-in/account`, its session seeded in `sessionStorage` under `bjjeire.localCompetitorSession`, removed afterwards through the account's own delete route if the sign-in created a record · not mocked · default seed. Use the shared `account` fixture (`@ui/fixtures`), which creates and deletes the account, and `seedLocalSession` (`@ui/support`) to seed its session; no admin-slice helper. Record requests with a `page.on('request')` listener, attached before the visit. Anchor the visit on a neutral mount (`main` or the route mounted), not on the gate, so the gate check lives only in the Then. Each Then (gate shown, no tabs or data, no Admin link, no admin request) is its own assertion and can fail on its own.

#### visitor should see only the organiser sign-in when opening the admin area

- Covers: `#8006`
- Oracle: the app spec (`#8006`).
- Steps:
  1. Given the environment reports BJJ Éire competitions or merch on
  2. When a visitor who is not signed in opens `/admin`
- Expected results:
  - Then they see only the organiser sign-in
  - And no count or tab is shown
- Why: the overview's counts are the organiser's business data.

Test design: UI · @acceptance · no data · not mocked · default seed. Needs no sign-in, but the admin area exists only while a flag is on: the tag `@competitions-or-merch-on` excludes the test through config where both are off, as dev and staging are today, and the Given fails, naming `BJJEIRE_COMPETITIONS_FLAG` and `MERCH_FLAG`, if the flag endpoint disagrees. Open `/admin` with `gotoRoute` anchored on a neutral mount (`main` or the route mounted), not on the sign-in prompt, so the gate check lives only in the Then. The shop and competitions slices already prove the gate on their own addresses; assert here that no tab bar or count appears.

#### organiser should see the admin overview and its tabs fit a phone screen

- Covers: `#8003`
- Oracle: the app spec ("Themes and phones": the admin area and its tab bar work at phone width) and the three tabs the flags allow.
- Steps:
  1. Given the environment reports BJJ Éire competitions and merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens the admin area at phone width
- Expected results:
  - Then the page does not scroll sideways
  - And the tabs Overview, Competitions and Shop are all visible
  - And every count's name and figure is visible
- Why: the header link once made every page scroll sideways at phone width, and the admin frame adds a tab bar and sign-out button to the same narrow screen.

Test design: UI · @acceptance @local-sign-in @mobile @bjjeire-competitions-on @merch-on · no data · not mocked · default seed. Describe tags `@admin @ui @mobile`. Reuse `expectNoSidewaysScroll` for the sideways scroll. "Fit" means inside the viewport: also assert `toBeInViewport` for each of the three tab links and for each count's name and figure. Do not assert a count value.

#### organiser should find no accessibility violations on the admin overview

- Covers: `#8003`
- Oracle: the WCAG 2.1 A and AA rules axe checks. Not a calculation shared with the app.
- Steps:
  1. Given the environment reports BJJ Éire competitions and merch on
  2. And the organiser is signed in with the local organiser sign-in
  3. When the organiser opens the admin area
- Expected results:
  - Then the overview shows no accessibility violations
- Why: the overview is a new screen of links, figures and a tab bar that no route sweep reaches, because it needs the organiser sign-in.

Test design: A11y · @acceptance @local-sign-in @bjjeire-competitions-on @merch-on · no data · not mocked · default seed · in `tests/features/admin/admin.a11y.acceptance.spec.ts`, describe tags `@admin @a11y @desktop`. Scan with `expectNoWcagViolations` after every count's figure is visible (the loading placeholder is not the final state). Dark mode, the suite default.

## Held for a product decision

None.

## Rejected

- Each count's link lands on exactly the filtered list for orders awaiting dispatch, unsettled refunds and sign-ups awaiting payment · T4 + T2 · `#8003` · overview integration test (each filter's exact result set) and the order and competition admin list ITs (the filters) · Why not T6: the overview block proves each count equals its list's total and one link landing; the shop slice owns the orders-by-status filter
- A count that fails to load says so, leaves the other counts showing, and Retry recovers · T4 · `#8003` · admin overview `*.integration.test.tsx` (the app's STC lists "a failed count" there) · Why not T6: a mocked summary 500 re-proves component state the MSW test already drives; revisit if a visitor-level failure appears
- A count of zero still shows, with "nothing to do" · T4 · `#8003` · admin overview `*.integration.test.tsx` · Why not T6: zero cannot be seeded on a shared stack, and a mocked body only tests the mock
- Summary routes refuse anonymous, account and reader callers · T2 · `#8006` · `OrderAdminSummaryIT` and `BjjEireCompetitionAdminSummaryIT` (suggested names, per the app's STC) · Why not T6: the shop and competitions slices already hold the 401 and competitor-token refusals for their admin routes; the visitor and account-holder UI blocks here prove the screen
- Each count against its seeded state, and each list filter (`refundStatus`, `openForSignUp`, sign-ups awaiting payment) · T2 · `#8003` · the summary and list `*IT`s · Why not T6: counts move on a shared stack; T6 compares a count with its list in one test
- Admin area and its tabs land on the default page, with nothing requested, while both flags are off · T4 · `#8001` · admin route `*.integration.test.tsx` · Why not T6: one stack runs one flag set (Coverage `#8005`); the real stack has both on
- Each tab shows only while its feature flag is on, every combination · T4 · `#8005` · `admin-tabs` integration test · Why not T6: one stack runs one flag set
- Opening `/admin`, `/admin/competitions` or `/admin/shop` from a bookmark restores the Microsoft session silently, signing out stops it, and an unconfirmed Microsoft sign-out says so · T4 · `#8004` · `admin-sign-in-gate` and `admin-auth` integration tests · Why not T6: the local stack signs in locally, so the silent check never runs; the sign-out block here proves the local half
- The tab stays marked on a detail page under it (`/admin/competitions/<id>`, `/admin/shop/products/<id>`) · T3 · `#8004` · `admin-tabs.unit.test.tsx` · Why not T6: a component given a route; the tab-switching block proves the marked tab on the real stack
- The Admin link is absent from every page, not only the home page, for a visitor and an account holder · T3 · `#8002` · navigation unit test (named in the app's STC) · Why not T6: the visitor and account-holder blocks check one page
- A snapshot of the admin area in light, dark and competition themes · T5 · `#8003` · admin `*.browser.test.tsx` · Why not T6: counts move, so a baseline would need a mock and would test the mock; theme tokens are the app's
- Organiser detail pages (`/admin/competitions/<id>`) opening without a second sign-in · T4 · `#8004` · admin gate integration test · Why not T6: the tab-switching block proves one sign-in across tabs, and the competitions slice owns its detail screens

- The Admin menu entry and header fit at tablet width (768px), between phone and desktop · T5 · `#8002` · header `*.browser.test.tsx` at 768px · Why not T6: the phone block proves the menu entry and header fit on the real stack; a second width is the same rule at another viewport, and the T6 phone projects have no 768px viewport

## Findings

- **F1 (open, competitions spec)**: `specs/features/competitions.md` finding F13 and the held `#5001`/`#3013` organiser scenarios say the Docker stack has no local organiser sign-in, because `/api/v1/local-sign-in/organiser` answers 401. The app has no such route. Its organiser sign-in is `POST /api/v1/local-sign-in` with no body (`LocalSignInController.signIn`, `ApiRoutes.LOCAL_SIGN_IN`), and the SPA's gate calls exactly that. So the organiser scenarios F13 holds can be driven, and this slice's blocks do not wait on it. Source: `bjjeire-java/src/bjjeire-api/.../LocalSignInController.java`, `src/bjjeire-app/src/lib/admin-auth.ts`.
- **F2 (resolved 2026-11-30)**: `src/api/features/competitions/competitor.service.ts` posted to `/api/v1/local-sign-in/competitor`, which accounts slice 1 replaced with `POST /api/v1/local-sign-in/account` (body `{email}`). That file is deleted. Sign-in now lives in shared code: `src/api/support/local-sign-in.ts`, the `account` and `organiser` fixtures in `@ui/fixtures` and `@api/fixtures`, and `seedLocalSession` in `@ui/support`. The SPA's session key for the account sign-in is `bjjeire.localCompetitorSession`. The organiser route is unaffected.
- **F3 (note)**: the agent seed browser pins `BjjEireCompetitions` and `Merch` off, so `/admin` lands on `/events` in the MCP browser and no signed-in admin page could be explored. The blocks above were planned from the app source (`admin-overview.tsx`, `admin-tabs.tsx`, `admin-sign-in-gate.tsx`, `admin-auth.ts`) and the specs.
