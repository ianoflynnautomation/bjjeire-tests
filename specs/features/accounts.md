# Acceptance spec: Accounts

**App spec**: `bjjeire-java/specs/features/accounts.md` (design record: `bjjeire-java/specs/004-accounts-order-history/spec.md`; decision: `bjjeire-java/docs/adr/0019-one-account-orders-read-through-it.md`)
**Requirements**: `bjjeire/requirements` · accounts epic (`#7001`–`#7034`, provisional; listed as their slices ship: `#7001`–`#7004` with app slice 1, `#7006`–`#7011` with app slice 2, `#7012` with slice 3, `#7021`–`#7027`, `#7033`, `#7034` with slice 5, `#7028`, `#7029` with slice 6, `#7030`–`#7032` with slice 7; every slice is built in the app as of 2026-12-03). `#7016`–`#7018` (app slice 4, sign-in by email code) were deployed on the Docker stack on 2026-12-01 and their scenarios are implemented (`#7016` is below T6, see Rejected; `#7017` stays lower-tier or preview). The scenarios moved from competitions keep their competitions issues: epic `&11` (`#5004`–`#5039`) and epic `&3` (`#3011`, `#3013`)
**Slice**: `tests/features/accounts/` · `src/ui/pages/accounts/` · `src/api/features/accounts/`
**Seeded**: `tests/features/accounts/seeded.ts`
**Agent seed**: `tests/agents/seed.spec.ts`
**Status**: planned · **Reconciled**: 2026-12-03 (app task T060: every T6 issue of the app's Acceptance Coverage has a block, a Held entry or a Rejected line)

One person has one BJJ Éire account, for BJJ Éire competitions and merch. It was a competitor account; the app's
slice 1 made it the account, which is reachable while either feature is on and asks only for a name until the first
competition sign-up asks for the competitor details. The app's API integration tests own the route gate for every flag
combination and the save rules; this suite proves the visitor sees the account, its sections and the sign-up step.

## Coverage

| Criterion                 | Owned by                                                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `#7001`                   | App repo (routes, every flag combination); planned UI below                                                                                |
| `#7002`                   | App repo; planned UI below                                                                                                                 |
| `#7003`                   | App repo; planned UI below                                                                                                                 |
| `#7004`                   | App repo; planned UI below                                                                                                                 |
| `#7005`                   | Withdrawn 2026-11-29                                                                                                                       |
| `#7006`                   | App repo; planned UI below                                                                                                                 |
| `#7007`                   | App repo (API)                                                                                                                             |
| `#7008`                   | App repo; planned UI below                                                                                                                 |
| `#7009`                   | App repo; planned UI below                                                                                                                 |
| `#7010`                   | App repo (API)                                                                                                                             |
| `#7011`                   | App repo; planned UI below                                                                                                                 |
| `#7012`                   | App repo (API); planned UI below                                                                                                           |
| `#7013`                   | App repo (API, and the notice in the SPA)                                                                                                  |
| `#7014`, `#7015`          | App repo (API)                                                                                                                             |
| `#7016`                   | App repo (T4 `account-page.integration.test.tsx`) and the tenant preview check; no T6 block (see Rejected). Deployed 2026-12-01            |
| `#7017`                   | Preview only: the account tenant's codes (app `docs/account-operations.md`); tenant task T005 and app task T039 still open                 |
| `#7018`                   | App repo (T2 order mails, T4 order page); UI implemented below; the mail itself Held below. Deployed on Docker 2026-12-01                  |
| `#7021`, `#7022`, `#7024` | App repo (T2 `AccountDeletionIT`, `OrderReleaseIT`; T4 `account-page.integration.test.tsx`); planned UI below. Built in the app 2026-12-03 |
| `#7023`, `#7025`–`#7027`  | App repo only (T2 `OrderReleaseIT`, `AccountDeletionIT`; T4); no T6 block (see Rejected)                                                   |
| `#7033`, `#7034`          | App repo only (T2 `AccountInactivitySweepIT`, fixed clock); no T6 block (see Rejected)                                                     |
| `#5006`, `#5010`          | Moved from competitions 2026-12-03; the signed-out page of `#5006` planned below, the hosted email-code sign-in Held                       |
| `#5011`                   | Withdrawn 2026-12-01 in competitions (no password); the id is kept and not reused                                                          |
| `#7030`, `#7031`          | App repo (T2 `AccountAdminIT`, T4 `admin-accounts.integration.test.tsx`); planned UI below. Built in the app 2026-12-03                    |
| `#7032`                   | App repo only (T2 `AccountAdminIT`, T4 `admin-accounts.integration.test.tsx`); no T6 block                                                 |
| `#7028`                   | App repo (T2 `AccountExportIT`, T4 `profile-page.integration.test.tsx`); planned UI below. Built in the app 2026-12-03                     |
| `#7029`                   | App repo only (T2 `AccountExportIT`); no T6 block                                                                                          |

## Scenarios

### UI

1. visitor should be offered to sign in or create an account when opening their account · `#5006`
2. account holder should see the details they changed, with an academy typed by hand, after signing back in · `#5007`, `#5008`
3. account holder should be saved with a gym from the directory as their academy · `#5008`
4. account holder should be able to create an account again with the same email after deleting their account · `#5012`
5. account holder should see no medals and no competitions entered before any results · `#5039`, `#3011`
6. account holder should see their medals once results are recorded · `#5039`
7. account holder should see no sign-ups before signing up for a competition · `#5021`, `#3011`
8. account holder should find no accessibility violations on their details · none
9. visitor should see one account entry when only merch is switched on · `#7001`
10. account holder should see Details, Sign-ups and Orders when both features are on · `#7002`
11. visitor should be asked only for a name when creating an account · `#7003`
12. account holder should be asked for competitor details before choosing a division at their first sign-up · `#7004`
13. account holder should see their name and account email filled in at checkout · `#7006`
14. account holder should see their order listed with its number, date, items, total and status · `#7008`
15. account holder should see a linked order's items, amounts, delivery details and status · `#7009`
16. visitor should be told a checkout was not found and see no order details when Stripe returns with an unknown session · `#7011`
17. account holder should see their saved competitor details and no incomplete notice on Details · `#7004`
18. account holder should find no accessibility violations on the orders list when opening Orders · `#7008`
19. account holder should find no accessibility violations on the seeded order's page · `#7009`
20. visitor should have their account saved with their name and be told competitor details come later when creating it · `#7003`
21. account holder should be offered the divisions they may enter once they give their competitor details at their first sign-up · `#7004`
22. account holder should see their order after signing in from its order link · `#7018`
23. visitor should be asked to sign in and see no order details when opening an order link signed out · `#7018`
24. account holder should be told an order is not in their account and offered another sign-in when opening another email's order link · `#7018`
25. account holder should be asked to sign in again on the same order address when choosing to sign in with another email · `#7018`
26. account holder should see a dispatched order with its tracking reference · `#7009`
27. account holder should see a refunded order as refunded in full · `#7009`

File layout (2026-11-30). `accounts.ui.acceptance.spec.ts` holds the entry, sign-in and sections: scenarios 1, 9 and 10 (9 has browser flags pinned, reads no environment flag and has no environment tag). `accounts-details.ui.acceptance.spec.ts` holds create, edit, delete and the empty medals: scenarios 2 to 5, 11 and 20. `accounts-sign-ups.ui.acceptance.spec.ts` holds the sign-ups: scenarios 7, 12 and 21. Scenarios 13 to 16 are in `accounts-orders.ui.acceptance.spec.ts` (merch only, no competitions tag). Scenarios 22 to 25 are also in `accounts-orders.ui.acceptance.spec.ts` (merch only, no competitions tag). Scenario 26 is in `accounts-orders.ui.acceptance.spec.ts` and scenario 27 in `accounts-orders-refund.ui.acceptance.spec.ts` (merch only, no competitions tag, read-only buyer). Scenarios 8, 18 and 19 are in `accounts.a11y.acceptance.spec.ts` (project `a11y`; 18 and 19 are merch only, no competitions tag, read-only shopper; moved from the planned competitions block "competitor should find no accessibility violations on the profile form"). Scenarios 6 and 17 (the seeded medallist, read-only) are in `accounts-medallist.ui.acceptance.spec.ts`. Scenarios 20 and 21 are new (split 2026-11-30 from 11 and 12, which keep their titles and now describe exactly what their steps read). Scenarios 7 and 12 moved from `accounts-details.ui`, and 11 from `accounts.ui`. Scenario 7 moved from the competitions scenario "competitor should see no sign-ups before signing up for a competition"; 6 from the planned competitions block "competitor should see their medals on their profile once results are recorded"; 5 from "competitor should see no medals and no competitions entered before any results"; 1 from "visitor should be offered competitor sign-in or registration when opening their account"; 3 from the competitions scenario of the same subject, "competitor should be saved with a gym from the directory as their academy"; 4 from "competitor should be able to sign up again with the same email after deleting their account"; 2 merges the two competitions scenarios "competitor should see their saved profile again after signing back in" and "competitor should be saved with an academy typed by hand when theirs is not listed".

### API

1. client should be refused an account save when the date of birth is in the future · none · moved from competitions "client should be refused a profile save with an invalid value when <field> is <value>" (`competitions-profile.api.acceptance.spec.ts`, removed 2026-11-30), narrowed from nine rows to the one that crosses the `competitorDetails` nesting
2. account holder should keep one account when saving it twice and signing in again with the same email · `#5007` · moved from competitions "competitor should keep one profile when saving it twice and signing in again with the same email" (`competitions-profile.api.acceptance.spec.ts`, removed 2026-11-30); the body nests the competitor fields under `competitorDetails` and the second save sends them again
3. client should be refused organiser-only routes with an account token when requesting <route> · `#5037`, `#5004`, `#3013` · merged from competitions "client should be refused changing a directory section with a competitor token when requesting <route>" and "client should be refused the organiser competition routes with a competitor token when requesting <route>" (`competitions-competitor-access.api.acceptance.spec.ts`, removed 2026-11-30), narrowed from thirteen rows to four
4. client should be refused the account routes without a token when requesting <route> · `#5009` · moved from competitions "client should be refused the competitor routes without a token when requesting <route>" (`competitions-access.api.acceptance.spec.ts`, retitled "…the registration routes…"): the four account rows; the `/api/v1/registration/me` row stays in competitions

Scenarios 1 to 4 are in `accounts.api.acceptance.spec.ts`. The app names the failing field `CompetitorDetails.DateOfBirth` (its Java path), not `competitorDetails.dateOfBirth`; the test asserts what the app returns.

## Constraints

- **Either flag.** The account exists while `BjjEireCompetitions` or `Merch` is on, and every account route answers
  404 while both are off. What the header shows and which account pages open is read from the browser's flags, which
  the suite pins, so a UI scenario about the entry or a page pins the flags it needs in the browser and runs on any
  environment. A scenario that calls the API with one feature on and not the other reads the environment's flag
  endpoint in its Given step through the shared `featureSwitchedOnGiven` (`src/api/support/feature-switched-on.ts`), which fails, naming the environment variable (`BJJEIRE_COMPETITIONS_FLAG` or `MERCH_FLAG`), when the environment disagrees. "Competitions off" alone never
  means "no account entry": with `Merch` on the entry exists (the competitions spec's no-entry scenario is worded for
  both flags off).
- **Flag tags are per test.** Each accounts test carries its own flag tags (`@bjjeire-competitions-on` and/or
  `@merch-on`), as its Test design lists them. Do not put `@bjjeire-competitions-on` on a describe that holds a
  merch-only test: the tag excludes the whole describe on a stack where competitions are off, and the merch-only blocks
  (`#7006`, `#7008`, `#7009`, `#7011`, and the orders accessibility block) would silently not run there. Keep merch-only
  tests in a describe with no competitions tag (or `@merch-on` alone), and tag each competitions test on the test
  itself. The accounts UI and API describes carried `@bjjeire-competitions-on` at describe level when this was written,
  which is the pattern to remove.
- **Orders blocks read the real `Merch` flag.** `#7006`, `#7008`, `#7009`, `#7011` and both orders accessibility blocks
  (the orders list and the seeded order's page) read the environment's real `Merch` flag through the shared
  `featureSwitchedOnGiven('Merch')` (`src/api/support/feature-switched-on.ts`), as `#7011` does. It fails, naming
  `MERCH_FLAG`, when the environment disagrees with the `@merch-on` tag. The orders list and order pages call
  order routes that the API refuses with merch off, so pinning the flag in the browser is not enough.
- **Local account sign-in.** Account scenarios sign in through the stack's local route, now
  `POST /api/v1/local-sign-in/account` (was `/competitor`), which issues a token for any email. They carry
  `@local-sign-in`. Each one uses a fresh `pw-<token>@example.test` account and deletes it afterwards, never the
  shared seed. The `account` and `organiser` fixtures (`@ui/fixtures`, `@api/fixtures`, on
  `src/api/support/local-sign-in.ts`) build it; `accountProfile` creates the account with competitor details through
  the API, and `seedLocalSession` (`@ui/support`) starts a UI test signed in.
- **Competitor details are reached two ways, never on the create form.** A new account's form asks for names only
  (`#7003`). The competitor-details form appears at the first competition sign-up, in place of the divisions
  (`#7004`), and on the Details page only once details exist. A scenario that needs that form therefore either gives
  the details at the first sign-up step and never submits the sign-up, or starts from an account created with details
  through the API and edits it in the UI.
- **Seeded accounts.** `medallist@acceptance.bjjeire.test` has complete competitor details;
  `shopper@acceptance.bjjeire.test` (new in app slice 1) has a name and no competitor details, and owns one confirmed
  order, `BJE-20260121-ACCNT1` (one Harp Rashguard, size M; €51.50 with delivery; seeded paid, app slice 2). Its email
  also holds one confirmed guest order, `BJE-20260110-GUEST1` (two Harp Rashguards, size M; €96.50 with delivery;
  placed 10 January 2026, before the account existed; no account link; app slice 3), which appears in the shopper's
  Orders by the verified email. Scenarios that read them never change them.
- **No order key.** The app's slice 2 removed `/shop/orders/:id`, `GET /api/v1/order/{id}` and `X-Order-Key`. Stripe
  returns to `/shop/checkout/complete?session_id=…`, and every order mail links to `/account/orders/{id}`.
- **Renamed in the app, slice 1.** `/api/v1/competitor/me` is `/api/v1/account/me`, `/me/history` is
  `/me/competitions`, and the profile body nests the competitor fields under `competitorDetails`. The app's T064
  (2026-12-03, app branch `004-accounts-acceptance-refactor`, not yet released) renames every `competitor-*` test id
  of the account (`competitor-account-link`, `competitor-sign-in*`, `competitor-profile-*`, `competitor-history*`,
  `competitor-sign-out`, `competitor-delete-account*`) to the same name with `account-` in place of `competitor-`,
  except `competitor-delete-account*`, which becomes `account-delete*`; `competitor-details-step` is unchanged. The
  suite's constants switch in the same release (T063). The competitor suites and helpers that call the old routes move here in the
  acceptance refactor (app tasks T060–T063), with `/cover-feature accounts`. Their blocks are under
  [Moved from competitions](#moved-from-competitions-app-tasks-t060t063-planned-2026-11-30).

## Planned

### One account for competitions and the shop (`#7001`–`#7004`, planned 2026-11-29, app slice 1)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 1 and `bjjeire-java/specs/stc/accounts/spec.md`.

#### visitor should see one account entry when only merch is switched on

- Covers: `#7001`
- Oracle: the app spec (`#7001`): one account entry point while BJJ Éire competitions or merch is on. Not a calculation shared with the app.
- Steps:
  1. Given merch is switched on and BJJ Éire competitions are switched off
  2. When a visitor opens the home page
  3. And the visitor chooses the account entry
- Expected results:
  - Then the navigation shows exactly one account entry
  - And the page shows the sign-in to the account
- Why: before this feature the entry existed only for competitions, so a shop-only launch would leave shoppers with no way into their account.

Test design: UI · @acceptance · no data · not mocked · "leads to the account" is proven by opening it: the test chooses the entry and the page that opens shows the account sign-in (its heading), with only merch pinned on in the browser, so the account page opens with merch alone and not merely a link to it · browser flags pinned `{ ...ALL_FEATURES_ENABLED, Merch: true, BjjEireCompetitions: false }`, so it runs on any environment whatever the API's flags say (no environment tag, like the competitions block "visitor should see no account entry when BJJ Éire competitions are switched off"). The entry and the signed-out account page read the browser's flags and call no account route. When generating, confirm that: if the signed-out page makes a call the environment's flags refuse, restore the skip on the flag endpoint instead. This is the either-flag half of the rule; the both-off half is the competitions spec's no-entry scenario.

#### account holder should see Details, Sign-ups and Orders when both features are on

- Covers: `#7002`
- Oracle: the app spec (`#7002`): Details always, Sign-ups while BJJ Éire competitions are on, Orders while merch is on.
- Steps:
  1. Given an account holder signed in with a fresh account
  2. And the environment reports BJJ Éire competitions and merch on
  3. When the account holder opens their account
- Expected results:
  - Then the account shows the sections Details, Sign-ups and Orders
  - And no visible text calls it a competitor account
- Why: a section missing, or the old "competitor" wording, tells a shopper the account is not for them.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on @merch-on · fresh account · not mocked · default seed. The Given "the environment reports BJJ Éire competitions and merch on" is real: the test reads both `BjjEireCompetitions` and `Merch` from `/api/v1/featureflag` through the shared `featureSwitchedOnGiven`, which fails, naming `BJJEIRE_COMPETITIONS_FLAG` or `MERCH_FLAG`, when either is off (the tags exclude the stacks known to disagree; the read covers the rest). The per-flag absence of a section is owned by the app's T4 test; do not repeat it here.

#### visitor should be asked only for a name when creating an account

- Covers: `#7003`
- Oracle: the app spec (`#7003`): creating an account asks only for basic details. The create form holds a first and a last name and no other field.
- Steps:
  1. Given a visitor signed in with a fresh email and no account yet
  2. When the visitor opens their account to create it
- Expected results:
  - Then the create form asks for a first name and a last name
  - And the create form does not ask for a date of birth, belt, gender or nationality
- Why: a shopper asked for their date of birth and belt to buy a T-shirt gives up, and the shop collects personal data it does not need.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · fresh account, deleted afterwards if it was created · not mocked · default seed. Checks the create form itself, before anything is saved: the fields it holds are the two name inputs, and no date, belt, gender or nationality control is present. Never submit the form here; saving is the next block. Split 2026-11-30 from one journey that checked the saved view, so a create form that asked for those fields would still have passed. The title is unchanged because it now describes this block exactly.

#### visitor should have their account saved with their name and be told competitor details come later when creating it

- Covers: `#7003`
- Oracle: the values the test types itself: a first and a last name. The app spec (`#7003`): the account exists without competitor details, and says they are asked for at the first competition sign-up.
- Steps:
  1. Given a visitor signed in with a fresh email and no account yet
  2. When the visitor creates their account with a first and last name
  3. And the visitor reloads their account
- Expected results:
  - Then the account is saved with that name
  - And the account says the competitor details will be asked for at the first competition sign-up
- Why: an account that does not keep the name it was created with, or that never says what comes next, leaves a new account holder unsure whether they are signed up.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · split 2026-11-30 from "visitor should be asked only for a name when creating an account" · fresh account, deleted afterwards · typed name `PW <token>` · not mocked · default seed. The reload is a step, so the Expected results read the saved account and not the form's local state. The second expectation needs BJJ Éire competitions on; with only merch on it does not show, which the app's T4 test owns. Not a repeat of the create-form block above: that one asserts what the form asks, this one what is saved.

#### account holder should be asked for competitor details before choosing a division at their first sign-up

- Covers: `#7004`
- Oracle: the app spec (`#7004`) and the seeded open competition `acceptance-open`: an account without competitor details is asked for them in place of the divisions.
- Steps:
  1. Given an account holder signed in with a fresh account that has a name and no competitor details
  2. When the account holder opens the sign-up for `acceptance-open`
- Expected results:
  - Then the sign-up asks for their competitor details
  - And no division is offered
- Why: a first-time competitor who is sent away to a profile page and has to find the sign-up again may never come back.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · fresh account, `acceptance-open` · not mocked · default seed. Reads the state straight after the sign-up opens, before anything is typed, so "before any division was offered" is an observation of the page and not a value captured during an action. Never submit a sign-up: it takes a seeded place and blocks deleting the account. Split 2026-11-30: the old single journey (details, then divisions) read "no division offered" once, as a side effect of giving the details. The title is unchanged because it describes this block.

#### account holder should be offered the divisions they may enter once they give their competitor details at their first sign-up

- Covers: `#7004`
- Oracle: the seed file `bjjeire-java/seeder/data-test/bjjeire-competitions/acceptance-open.json` (competition date 2035-06-02) and fixed competitor details: male, blue belt, born 1990-01-01 (45 on the competition day, so Adult, Master 1 and Master 2 are open to them). The recorded expected division list, read from the seed file, is exactly one: `acce99000000000000000102`, Gi, Male, Adult, Blue, -82.3 kg. The seed's other four divisions differ in gender, belt or age category.
- Steps:
  1. Given an account holder signed in with a fresh account that has a name and no competitor details
  2. When the account holder opens the sign-up for `acceptance-open`
  3. And the account holder gives their competitor details
- Expected results:
  - Then the divisions offered are exactly Gi, Male, Adult, Blue, -82.3 kg
  - And the sign-up no longer asks for competitor details
  - And the account holder is still on the sign-up page for `acceptance-open`
- Why: a first-time competitor offered the wrong divisions enters the wrong bracket, or is offered none and gives up.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · split 2026-11-30 from the `#7004` block above · fresh account, `acceptance-open` · not mocked · default seed. Fixed details `{ nationality: 'IE', gender: 'MALE', belt: 'BLUE', dateOfBirth: '1990-01-01' }`, and the expected list written in `seeded.ts` as `SEEDED_OPEN_COMPETITION` data copied from the seed file (a division id and its label as the page shows it), never filtered from the API's divisions, which would re-implement the app's eligibility rule in the test. Decision: a recorded list over narrowing the Expected result, because a wrong list is exactly what a competitor would notice and a narrowed check would miss it; the rule's boundaries (age cut-offs, other belts, genders) stay with T1 `EligibilityTest`, so only this one answer is recorded. If the seed file's divisions change this block fails and the record is updated in the same change. "The same page" check: the URL is asserted with `toHaveURL` against the known `acceptance-open` sign-up address, the app route `/competitions/acceptance-open/sign-up` (built from the accounts constants and the seeded slug), and never against a value read back from the page or recorded earlier, so the divisions did not come from a navigation to another page. Never submit a sign-up.

### Orders placed while signed in (`#7006`, `#7008`, `#7009`, `#7011`, planned 2026-11-29, app slice 2)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 2 and `bjjeire-java/specs/stc/accounts/spec.md`. Paying
at Stripe stays out of reach of the suite (`shop.md` § Held); these use the seeded order or stop before payment.

#### account holder should see their name and account email filled in at checkout

- Covers: `#7006`
- Oracle: the app spec (`#7006`): signed in, the name and verified email are filled in, and the email cannot be changed.
- Steps:
  1. Given an account holder signed in as `shopper@acceptance.bjjeire.test`
  2. And a seeded product in their basket
  3. When the account holder opens checkout
- Expected results:
  - Then the name shows their account's name
  - And the email shows their account's email and cannot be edited
  - And checkout says the order will be kept in their account
- Why: a signed-in shopper who has to retype their email can mistype it, and the order then belongs to nobody.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded shopper and seeded rashguard · not mocked · default seed. Stop before paying: do not submit the form.

#### account holder should see their order listed with its number, date, items, total and status

- Covers: `#7008`
- Oracle: the seed file `seeder/data-test/orders/acceptance-orders.json` (`BJE-20260121-ACCNT1`, one Harp Rashguard size M, €51.50, confirmed). Narrowed 2026-11-30 from "…their orders newest first…": one seeded order cannot show an order of two, so the title claims only what the steps prove.
- Steps:
  1. Given an account holder signed in as `shopper@acceptance.bjjeire.test`
  2. When the account holder opens Orders in their account
- Expected results:
  - Then order `BJE-20260121-ACCNT1` is listed
  - And it shows its date, "Harp Rashguard, Size M × 1", €51.50 and "Confirmed"
  - And it offers no return to payment
- Why: the order history is what the owner asked for; an empty or wrong list sends shoppers to support.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded shopper and order · not mocked · default seed. The environment may hold more of this account's orders placed by other runs: assert the seeded one is present, not that it is the only one, and assert no order of them. Newest-first ordering, the 100-per-page paging and the empty message are owned by T2 `AccountOrderIT` and T4 `account-orders-page.integration.test.tsx` (see Rejected).

#### account holder should see a linked order's items, amounts, delivery details and status

- Covers: `#7009`
- Oracle: the seed file `acceptance-orders.json` (lines, €45.00 items, €6.50 delivery, €51.50 paid, delivering to Seán Ó Briain, 1 Shop Street, Galway, H91 E2K3).
- Steps:
  1. Given an account holder signed in as `shopper@acceptance.bjjeire.test`
  2. When the account holder opens order `BJE-20260121-ACCNT1` from Orders
- Expected results:
  - Then the order shows "Confirmed"
  - And it lists the rashguard in size M with its price
  - And it shows €45.00 items, €6.50 delivery and €51.50 paid
  - And it shows the delivery address
- Why: a shopper who cannot see what they paid for and where it goes cannot spot a wrong order before it ships.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded shopper and order · not mocked · default seed

#### visitor should be told a checkout was not found and see no order details when Stripe returns with an unknown session

- Covers: `#7011`
- Oracle: the app spec (`#7011`, FR-014a): an unknown checkout session reads "We could not find this checkout" and shows no order details. Narrowed 2026-11-30 from "…only the order number and payment state…": the steps reach only the not-found state, so the title claims only that.
- Steps:
  1. Given the merch shop is switched on
  2. When a visitor opens the return page with a checkout session that does not exist
- Expected results:
  - Then the page says it could not find this checkout and that a receipt is on its way if they paid
  - And it shows no order details
- Why: the return page is reachable by anyone holding its address, so it must never show who bought what.

Test design: UI · @acceptance @merch-on · a made-up `cs_test_…` session id · not mocked · creates nothing · the Given "the merch shop is switched on" reads the environment's real `Merch` flag from `/api/v1/featureflag` through the shared `featureSwitchedOnGiven`, which fails, naming `MERCH_FLAG`, when it is off, because the return page calls the API for the session and the API refuses it with merch off (that answer would not be "not found"). The paid and awaiting states, with "only the order number and payment state, no personal details" and "View your order", need a real Stripe session and are owned by the app's `checkout-complete-page.integration.test.tsx` and `AccountOrderIT` (see Rejected).

### Guest orders by verified email (`#7012`, planned 2026-12-01, app slice 3)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 3 and `bjjeire-java/specs/stc/accounts/spec.md`. The
local sign-in issues the email claim directly, so it counts as a verified email (ADR-0014). An unverified email, letter
case and `+` tags, and a changed email are owned by the app's T2 `GuestOrderLinkIT` and T4
`account-orders-page.integration.test.tsx`: the local sign-in cannot issue a token without an email or change one.

#### account holder should see the guest order placed with their email before they had an account

- Covers: `#7012`
- Oracle: the seed file `seeder/data-test/orders/acceptance-orders.json` (`BJE-20260110-GUEST1`: no `accountId`, email `shopper@acceptance.bjjeire.test`, two Harp Rashguards size M, €96.50, confirmed, placed 10 January 2026) and `seeder/data-test/accounts/acceptance-shopper.json` (created 20 January 2026).
- Steps:
  1. Given an account holder signed in as `shopper@acceptance.bjjeire.test`
  2. When the account holder opens Orders in their account
- Expected results:
  - Then order `BJE-20260110-GUEST1` is listed
  - And it shows "Harp Rashguard, Size M × 2", €96.50 and "Confirmed"
  - And opening it shows the order with its delivery address
- Why: most shoppers buy as guests first; if their earlier orders are missing, the account's order history is empty for the people who want it most.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded shopper and seeded guest order · not mocked · default seed. Assert the seeded order is present, not its position: other runs may have placed orders for this account.

### Order history after fulfilment (`#7009`, `#7012`, planned 2026-12-02)

The app repo's test dataset gained a second shopper on 2026-12-02 so these read seeded states, never ones a run made:
`seeder/data-test/accounts/acceptance-buyer.json` (`buyer@acceptance.bjjeire.test`, Niamh Ní Dhónaill, basic details
only) and `seeder/data-test/orders/acceptance-order-states.json`, whose times are relative to the seed run. The
buyer's account owns `BJE-20261201-DSPTCH` (dispatched, tracking `AN123456789IE`), `BJE-20261201-RFNDED` (refunded in
full) and `BJE-20261201-SENDAA` (paid, waiting to be sent), and matches the guest order `BJE-20261201-RFFAIL` (refund
failed at Stripe) by email. The shopper's account (`SEEDED_ACCOUNT_SHOPPER`) is unchanged. Add `SEEDED_ACCOUNT_BUYER` and
the four orders to `seeded.ts` as the blocks are automated. Shared by every run: assert them, never change them.

#### account holder should see a dispatched order with its tracking reference

- Covers: `#7009`
- Oracle: the seed file (`BJE-20261201-DSPTCH`: two Logo T-Shirts size M and one Competition Shorts size M, €91.50 with €6.50 delivery, tracking `AN123456789IE`).
- Steps:
  1. Given an account holder signed in as `buyer@acceptance.bjjeire.test`
  2. When the account holder opens order `BJE-20261201-DSPTCH` from Orders in their account
- Expected results:
  - Then it shows "On its way" and "Your order has been sent. Tracking reference: AN123456789IE."
  - And both lines with their sizes and quantities, and €91.50
- Why: "where is my parcel?" is the question a shopper opens their account to answer.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded buyer and order · not mocked · re-seeded stack.

#### account holder should see a refunded order as refunded in full

- Covers: `#7009`
- Oracle: the seed file (`BJE-20261201-RFNDED`: refund completed, €51.50).
- Steps:
  1. Given an account holder signed in as `buyer@acceptance.bjjeire.test`
  2. When the account holder opens order `BJE-20261201-RFNDED`
- Expected results:
  - Then it shows "Refunded" and "This order was refunded in full to your original payment method."
  - And it offers no way to pay
- Why: a shopper told their money is coming back stops chasing it; one told nothing writes in.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded buyer and order · not mocked · re-seeded stack.

#### account holder should see a guest order whose refund is still with Stripe as refund issued

- Covers: `#7009`, `#7012`
- Oracle: the seed file (`BJE-20261201-RFFAIL`: no `accountId`, the buyer's email, a Belfast address, refund `FAILED`) and the app's `AccountOrderPage` rule (a refund not yet completed reads as issued, never as failed).
- Steps:
  1. Given an account holder signed in as `buyer@acceptance.bjjeire.test`
  2. When the account holder opens Orders in their account
- Expected results:
  - Then `BJE-20261201-RFFAIL` is listed, though it was placed as a guest
  - And opening it shows "Refunded", "A full refund has been issued. It can take 5 to 10 days to appear." and the Belfast delivery address
- Why: Stripe's failures are the organiser's to resolve; the shopper sees the refund is under way, and the guest order is in their history because the email matches.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded buyer and guest order · not mocked · re-seeded stack. Assert presence, not position.

#### account holder should not see another shopper's orders

- Covers: `#7009`
- Oracle: the seed files (the shopper's `BJE-20260121-ACCNT1` and `BJE-20260110-GUEST1`; the buyer's orders above).
- Steps:
  1. Given an account holder signed in as `buyer@acceptance.bjjeire.test`
  2. When the account holder opens Orders in their account
- Expected results:
  - Then neither of the shopper's orders is listed
  - And opening `/account/orders/acce77000000000000000001` (the shopper's order) shows that the order could not be found
- Why: an order shows a name, an email and a home address; one account seeing another's is a data breach.

Test design: UI · @acceptance @local-sign-in @merch-on · both seeded accounts · not mocked · default seed. The app's `AccountOrderIT` owns the API refusal; this proves the page end to end once, now that a second seeded shopper exists.

### Sign-in by email code and order links (`#7016`, `#7018`, app slice 4, deployed on the Docker stack and implemented 2026-12-01)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 4 and `bjjeire-java/specs/stc/accounts/spec.md`. The
email code is the account tenant's hosted page, which the local stack replaces with a typed email (ADR-0014): these
scenarios run against the local sign-in, and the code itself (`#7017`, wrong, expired and reused codes) is a preview
check in the app's `docs/account-operations.md`, not a test here. The order link is the address every order mail's
"View your order" points to, `/account/orders/{id}`; reading the mail itself stays Held below.

#### account holder should see their order after signing in from its order link

- Covers: `#7018`
- Oracle: the seed file `seeder/data-test/orders/acceptance-orders.json` (`BJE-20260121-ACCNT1`, id `acce77000000000000000001`, owned by `shopper@acceptance.bjjeire.test`).
- Steps:
  1. Given a visitor who is not signed in
  2. When they open the order link of `BJE-20260121-ACCNT1`
  3. And they sign in as `shopper@acceptance.bjjeire.test` from that page
- Expected results:
  - Then they are on the order's own address
  - And order `BJE-20260121-ACCNT1` shows
  - And the order reads "Confirmed"
- Why: every order mail leads here; if signing in lost the address, the shopper would have to hunt for the order.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded shopper's order `acce77000000000000000001` (read only) · not mocked · default seed. The seeded shopper is never written to (the `guardedShopper` guard stays). Start with no session (do not use `seedLocalSession`). The When step ends with a readiness wait that the sign-in has gone (the sign-in is no longer visible), so "on the order's own address" is checked after sign-in: the sign-in shows on the same route, so the URL alone proves nothing. The order showing and reading "Confirmed" are one `test.step` line each.

#### visitor should be asked to sign in and see no order details when opening an order link signed out

- Covers: `#7018`
- Oracle: the app spec (`#7018`, `bjjeire-java/specs/stc/accounts/spec.md`): an order link opened signed out brings the sign-in first, before the order. The order is `BJE-20260121-ACCNT1`, id `acce77000000000000000001`.
- Steps:
  1. Given a visitor who is not signed in
  2. When they open the order link of `BJE-20260121-ACCNT1`
- Expected results:
  - Then the sign-in is shown
  - And no order number, item, total or address of the order is shown
- Why: an order link forwarded or opened on a shared device must ask who is looking before it shows anyone's order.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded shopper's order `acce77000000000000000001` (read only) · not mocked · default seed. No session and no sign-in step. Anchor the absence on the sign-in: wait for the sign-in to be visible, then assert the order number, items, total and address locators are not visible (web-first, never before the sign-in shows). Nothing is written, no fixture needed.

#### account holder should be told an order is not in their account and offered another sign-in when opening another email's order link

- Covers: `#7018`
- Oracle: the app spec (`#7018`, `#7010`): an order not linked to the account reads "This order is not in this account", names the email signed in, and offers "Sign in with another email".
- Steps:
  1. Given an account holder signed in with a new email that has no orders
  2. When they open the order link of `BJE-20260121-ACCNT1`
- Expected results:
  - Then the page says the order is not in this account
  - And it names the email they are signed in with
  - And it shows no number, item, total or address of the order
  - And it offers "Sign in with another email"
- Why: a shopper who signed in with the wrong email must learn which email they used and be offered a way to switch, without the page revealing anyone else's order.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded shopper's order `acce77000000000000000001` (read only) · a `namedAccount` fixture (an `account` with a name saved) for the other-email holder (unique email per run, deleted afterwards) · not mocked · default seed. The seeded shopper is never written to. Offering is asserted visible, not clicked. "It names the email they are signed in with" asserts the email only, not the full sentence. The copy source is `bjjeire-java/specs/features/accounts.md` (line ~128, "You are signed in as <email>. …").

#### account holder should be asked to sign in again on the same order address when choosing to sign in with another email

- Covers: `#7018`
- Oracle: the app spec (`bjjeire-java/specs/stc/accounts/spec.md`): "Sign in with another email" signs out and brings the sign-in back on the same address. The order is `BJE-20260121-ACCNT1`, id `acce77000000000000000001`.
- Steps:
  1. Given an account holder signed in with a new email that has no orders
  2. And they have opened the order link of `BJE-20260121-ACCNT1` and been told it is not in their account
  3. When they choose "Sign in with another email"
  4. And they open the order link of `BJE-20260121-ACCNT1` again
- Expected results:
  - Then the sign-in is shown
  - And they are on the order's own address
- Why: a shopper who picked the wrong email must be signed out by the choice, or opening the order link again would still put them in the wrong account.

Test design: UI · @acceptance @merch-on @local-sign-in · seeded shopper's order `acce77000000000000000001` (read only) · a `namedAccount` fixture (an `account` with a name saved) for the other-email holder (unique email per run, deleted afterwards) · not mocked · default seed. The seeded shopper is never written to. Step 4 is a full reload of the order's address in the same page. `seedLocalSession` has a once-only marker, so the reload does not re-seed the session. If the session survived the choice, the reload would show "not in this account" and the first Then would fail; the sign-in shown is the proof the choice ended the session (the app spec, `bjjeire-java/specs/features/accounts.md` ~line 128, says it signs out and clears everything cached for the account). Assert the sign-in visible first, then the URL.

### Deleting an account (`#7021`, `#7022`, `#7024`, planned 2026-12-02, app slice 5)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 5 and `bjjeire-java/specs/stc/accounts/spec.md`. Every
block here deletes an account, so each uses a fresh account of its own, never a seeded one. Below T6, owned by the app:
the release of linked orders and its audit (`#7023`, T2 `OrderReleaseIT`), the organiser fulfilling a released order
and its mails without an account link (`#7025`, T2), retention (`#7026`, T2), the open-sign-up refusal and the open
order that does not block (`#7027`, T2 `AccountDeletionIT`, `OrderReleaseIT`, and T4), and the inactivity warning and
deletion (`#7033`, `#7034`, T2 `AccountInactivitySweepIT` with a fixed clock).

#### account holder should be told what is erased and which orders are kept before deleting their account

- Covers: `#7021`
- Oracle: the app spec (`#7021`) and its copy in `bjjeire-java/src/bjjeire-app/src/config/content/account.ts` (`deleteErased`, `deleteOrdersKept`, `deleteOrdersNeverReturn`, `deleteOrdersStillSent`): before confirming, the holder is told that the account and details are erased now, that orders are kept for six years after payment for accounting and no longer linked to them, that kept orders do not come back with a new account, and that an undispatched order is still sent.
- Steps:
  1. Given an account holder signed in with a fresh account
  2. When the account holder chooses to delete their account
- Expected results:
  - Then they are told their account, details and competitor details are erased now
  - And they are told their merch orders are kept for six years after payment, because the law requires accounting records, and are no longer linked to them
  - And they are told kept orders will not come back if they make a new account with the same email
  - And they are told an order not yet dispatched will still be sent to them
  - And the account is still there until they confirm
- Why: a person who deletes their account without being told their orders are kept, or that an order on its way still comes, may think the shop lost their parcel or kept data it promised to erase.

Test design: UI · @acceptance @local-sign-in @merch-on · fresh account, deleted afterwards · not mocked · default seed. Read the four lines inside the confirmation (role `alertdialog`), never the page as a whole. "Still there" is a step, not a side effect: choose "Keep my account" and see the details again. Assert the sentences the app's copy holds; they are the oracle, not a calculation.

#### account holder should be signed out and their earlier session refused after deleting their account

- Covers: `#7022`
- Oracle: the app spec (`#7022`, FR-017): deleting erases the account, signs the holder out and refuses earlier sessions.
- Steps:
  1. Given an account holder signed in with a fresh account that has competitor details
  2. When the account holder deletes their account
  3. And a client requests the account's details with the token from before the deletion
- Expected results:
  - Then the visitor is offered to sign in to their account
  - And the request is refused as unauthorised
- Why: a session that still works after deletion would let anyone holding the old browser read or recreate the details the person asked to erase.

Test design: UI with one API step · @acceptance @local-sign-in @bjjeire-competitions-on · fresh account, deleted by the scenario · not mocked. Keep the account token the local sign-in issued before the deletion, and send it to `GET /api/v1/account/me` after; expect `expectProblem` 401 `urn:bjjeire:unauthorized`. Not a repeat of the `#5012` re-create block: that one proves a later sign-in works, this one that the earlier session does not.

#### account holder should see no order from before deleting their account after creating it again with the same email

- Covers: `#7024`
- Oracle: the app spec (`#7024`, FR-019): released orders never appear in an account created later with the same email. The order the test places itself, and its number.
- Steps:
  1. Given an account holder signed in with a fresh account that has placed an order, not yet paid
  2. And the order is listed in Orders in their account
  3. When the account holder deletes their account
  4. And the account holder signs in again with the same email and creates their account
  5. And the account holder opens Orders in their account
- Expected results:
  - Then the order placed before the deletion is not listed
  - And opening that order's address says it is not in this account
- Why: someone who deleted their account was promised it was gone; their old orders reappearing in a new account would break that promise, and anyone who later gets that email address would see a stranger's purchases.

Test design: UI · @acceptance @local-sign-in @merch-on @stripe-test · creates its own product and an unpaid order, placed with the fresh account's token through the API (`POST /api/v1/order`, as the shop's `@stripe-test` blocks do, so no browser reaches Stripe) · creates and deletes the account · not mocked · local and docker only, with Stripe test keys. Step 2 is a real step, so the absence after the deletion is not vacuous. Wait for a fresh sign-in to be accepted after the deletion, as the `#5012` re-create block does (a token from the deletion's own second is refused). Find the order by its number; never assert the list is empty, because the new account must show nothing of the old one but the check is for that order. A guest order placed after the deletion appearing is owned by the app's T2 `OrderReleaseIT`; it needs a second order and adds no visitor journey.

### Organiser account tools (`#7030`, `#7031`, planned 2026-12-03, app slice 7)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 7 and `bjjeire-java/specs/stc/accounts/spec.md`. The
organiser finds an account at `/admin/accounts` (the admin area's Accounts tab, while either flag is on) by its whole
email, views it, and deletes it with the self-service rules. Below T6, owned by the app: a partial email or a name
finding nothing, and the email's trimming and letter case (`#7030`, T2 `AccountAdminIT`); the open-sign-up refusal,
the undispatched order that does not block, the released orders and the `ORGANISER` audit actor (`#7031`, T2
`AccountAdminIT`, T4); every refusal of an account token, a reader token or no token, and the absence of any PUT,
PATCH or POST route and of any edit control (`#7032`, T2 `AccountAdminIT`, T4 `admin-accounts.integration.test.tsx`).

#### organiser should see an account's details and linked orders when searching its exact email

- Covers: `#7030`
- Oracle: the seed (`shopper@acceptance.bjjeire.test`: a name and no competitor details; its owned order
  `BJE-20260121-ACCNT1` and its guest order `BJE-20260110-GUEST1`, both linked) and the app's copy in
  `bjjeire-java/src/bjjeire-app/src/config/content/account-admin.ts` (`competitor.none`, `signUps.none`).
- Steps:
  1. Given the organiser is signed in
  2. When the organiser opens Accounts in the admin area
  3. And the organiser searches for the account `shopper@acceptance.bjjeire.test`
- Expected results:
  - Then the account shows the email `shopper@acceptance.bjjeire.test` and the shopper's name
  - And it says no competitor details were given
  - And it lists the orders `BJE-20260121-ACCNT1` and `BJE-20260110-GUEST1`
  - And it offers to delete the account and no way to change its details
- Why: the organiser answers a person's request for what BJJ Éire holds about them from this screen; an order missing
  from it, the guest one above all, would make that answer incomplete.

Test design: UI · @acceptance @local-sign-in @merch-on · seeded shopper and its two orders · read-only: never press
"Delete account" · not mocked · default seed. Shared `organiser` fixture with `seedLocalSession`; open the tab by
clicking it, not by address. Tab `admin-tab-accounts`; page `account-admin-page`; search by the label "Email address"
and the button "Find account"; the account `account-admin-account`; order rows `account-admin-order-row`, found by
number, never by position. "No way to change" is the account section holding no text box and no button but "Delete
account"; assert it inside `account-admin-account` only. Read the seed's names from the shared seed constants, not a
literal.

#### organiser should delete an account on request and find it no longer exists

- Covers: `#7031`
- Oracle: the app spec (`#7031`, FR-029): the organiser's deletion has the result of self-service deletion; the app's
  copy (`delete.deleted`, `search.notFound` in `config/content/account-admin.ts`).
- Steps:
  1. Given a fresh account with a name, created through the local account sign-in
  2. And the organiser is signed in
  3. And the organiser has found that account by its email in Accounts
  4. When the organiser deletes the account and confirms
- Expected results:
  - Then the page says the account is deleted and its orders are kept for accounting
  - And searching for the same email again says no account has it
  - And a request for the account's details with the account's token from before the deletion is refused as
    unauthorised
- Why: a person who asked the organiser to delete them must end up exactly where self-service deletion leaves them:
  gone, and their old session dead.

Test design: UI with one API step · @acceptance @local-sign-in @competitions-or-merch-on · fresh `pw-<token>@example.test`
account created with the `account` fixture, deleted by the scenario (the fixture's own cleanup must tolerate the
account already being gone) · not mocked · default seed. Keep the account token the local sign-in issued in step 1
and send it to `GET /api/v1/account/me` after the deletion; expect `expectProblem` 401 `urn:bjjeire:unauthorized`.
Confirm inside the `alertdialog`, by the button "Delete the account". The deleted notice is `account-admin-deleted`;
the not-found notice `account-admin-not-found`. Not a repeat of the `#7022` block: that one deletes from the holder's
own Details page.

### Download my data (`#7028`, planned 2026-12-03, app slice 6)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Story 6 and `bjjeire-java/specs/stc/accounts/spec.md`. The
account's Account section offers "Download my data", which saves `bjjeire-account-data.json`: the account's details,
competitor details, sign-ups with payment, refund and medal, and linked orders. Below T6, owned by the app: every field
of the file, the orders it holds and leaves out, the audit record and the limit of five downloads an hour (`#7028`, T2
`AccountExportIT`); the file saved unchanged and the limit message (`#7028`, T4 `profile-page.integration.test.tsx`);
nothing about anyone else (`#7029`, T2 `AccountExportIT`).

#### account holder should download a file with their details and medals when choosing Download my data

- Covers: `#7028`
- Oracle: `SEEDED_ACCOUNT_MEDALLIST` (Aoife Ní Bhriain, `medallist@acceptance.bjjeire.test`, Blue belt): gold in the Gi
  female adult blue -64 kg division and silver in the No-Gi one of `acceptance-finished`. The app's copy in
  `bjjeire-java/src/bjjeire-app/src/config/content/account.ts` (`account.exportData`).
- Steps:
  1. Given an account holder signed in as `medallist@acceptance.bjjeire.test`
  2. When the account holder opens Details in their account
  3. And the account holder chooses "Download my data"
- Expected results:
  - Then a file named `bjjeire-account-data.json` is saved
  - And it holds the email `medallist@acceptance.bjjeire.test` and the name Aoife Ní Bhriain
  - And it holds the competitor details with the Blue belt
  - And it holds the two sign-ups of Acceptance Finished, one with the gold medal and one with the silver
- Why: a person asking what BJJ Éire holds about them must get it all in one step, results included, without writing to
  the organiser.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · seeded medallist and competition · read-only:
never save or delete the seeded account · not mocked · local and docker only. Wait for Playwright's `download` event
around the click; assert `suggestedFilename()`, then read the saved file and parse it as JSON (the format is the
oracle, not the page). Find the sign-ups by competition name and medal, never by position; the environment's other runs
add no sign-ups to this account, but do not assert the list length. Values from the shared seed constants, not
literals. The API allows five downloads an hour per account: download once per test, no retries that download again,
and keep this the only block that downloads as the medallist, or parallel projects and reruns will meet the 429. The
merch orders in the file are owned by T2; the medallist owns none.

### Details and accessibility of the account (planned 2026-11-30, app slices 1 and 2)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Stories 1 and 2.

#### account holder should see their saved competitor details and no incomplete notice on Details

- Covers: `#7004`
- Oracle: `SEEDED_ACCOUNT_MEDALLIST` (Aoife Ní Bhriain, Blue belt, Liffey BJJ, Atlantic Alliance, complete competitor details).
- Steps:
  1. Given an account holder signed in as `medallist@acceptance.bjjeire.test`
  2. When the account holder opens Details in their account
- Expected results:
  - Then the account shows the name Aoife Ní Bhriain
  - And it shows the competitor details Ireland, 21 August 1994, Female, Blue belt, Liffey BJJ and Atlantic Alliance
  - And it does not say the competitor details are incomplete
- Why: an account holder whose details are complete but is told to finish them again is turned away from sign-ups the app would accept.

Test design: UI · @acceptance @local-sign-in @bjjeire-competitions-on · seeded medallist · not mocked · default seed. Read-only: never press save. Nationality, date of birth and gender are part of this block (values from `SEEDED_ACCOUNT_MEDALLIST`: `IE`, `1994-08-21`, `FEMALE`); assert each and not only belt, academy and affiliation. Decision: the date of birth is asserted as the date control's ISO value `1994-08-21`; the browser draws the display text, and the step's "21 August 1994" is the same date. The "not complete enough to sign up" notice is the app's wording; read it from `specs/004-accounts-order-history/` or the app's `config/content/account.ts`, and assert its absence only.

#### account holder should find no accessibility violations on the orders list when opening Orders

- Covers: `#7008`
- Oracle: the WCAG 2.1 A and AA rules axe checks, on the seeded shopper's Orders list with `BJE-20260121-ACCNT1` listed. Not a calculation shared with the app.
- Steps:
  1. Given an account holder signed in as `shopper@acceptance.bjjeire.test`
  2. When the account holder opens Orders in their account
- Expected results:
  - Then the orders list shows no accessibility violations
- Why: the order history is the page a shopper returns to after paying, and a keyboard or screen-reader user must be able to read it.

Test design: A11y · @acceptance @merch-on @local-sign-in · seeded shopper and order `BJE-20260121-ACCNT1` · read-only `shopperSession` · not mocked · default seed · in `tests/features/accounts/accounts.a11y.acceptance.spec.ts`, in a describe with no competitions tag (the file's Details scan carries `@bjjeire-competitions-on`; see Constraints, "Flag tags are per test"). Scan after the seeded order's card is visible (filters and content load first). The scan runs before leaving Orders.

#### account holder should find no accessibility violations on the seeded order's page

- Covers: `#7009`
- Oracle: the WCAG 2.1 A and AA rules axe checks, on the page of order `BJE-20260121-ACCNT1`. Not a calculation shared with the app.
- Steps:
  1. Given an account holder signed in as `shopper@acceptance.bjjeire.test`
  2. When the account holder opens the page of order `BJE-20260121-ACCNT1`
- Expected results:
  - Then the order page shows no accessibility violations
- Why: the order page holds the items, amounts and delivery address a shopper checks, and a keyboard or screen-reader user must be able to read them.

Test design: A11y · @acceptance @merch-on @local-sign-in · seeded shopper and order `BJE-20260121-ACCNT1` · read-only `shopperSession` · not mocked · default seed · in `tests/features/accounts/accounts.a11y.acceptance.spec.ts`, in a describe with no competitions tag. Open the order by its address (`/account/orders/:id`), because the `#7009` block already proves it opens from Orders. Scan once the order's items and delivery address are visible.

### Moved from competitions (app tasks T060–T063, planned 2026-11-30)

Behaviour: `bjjeire-java/specs/features/accounts.md` User Stories 1 and 2, and `bjjeire-java/specs/features/competitions.md` User Stories BE2 and BE5, which still hold for the account. These scenarios proved the competitor account and profile in `competitions`. The account is now the account, so they move here with their requirement issues, reworded: "competitor" is "account holder" and "competitor account" is "account". The 5 UI tests that filled competitor details on a new account's create form fail on the current app, because that form asks for names only (`#7003`). Each block below states how its journey now reaches the details form (see Constraints). Each block's Test design names its source test, and the source scenario in `competitions.md` carries a "moving to accounts" note. A writer moves a title together with its test, in one change.

Journey rules for this section:

- Details given at the first sign-up step are owned by the `#7004` block above. The blocks here never repeat that journey; they start from an account created with details through the API and edit it in the UI, or from a name-only account.
- No block creates a sign-up. A sign-up takes a seeded place and blocks deleting the account.

#### visitor should be offered to sign in or create an account when opening their account

- Covers: `#5006`
- Oracle: the app spec (accounts User Story 1 and competitions BE2, "Signing in"): signed out, the account page offers sign-in or account creation in one place and loads nothing of the account. The app's copy: heading "Sign in to your account", button "Sign in or create an account".
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. When a visitor opens their account from the navigation
- Expected results:
  - Then the visitor is asked to sign in to their account
  - And the visitor is offered to sign in or create an account
  - And no account details are shown
- Why: a visitor who cannot find where to sign up for an account can never enter a competition or see an order.

Test design: UI · @acceptance @bjjeire-competitions-on · no data · not mocked · empty `storageState` · starts on Competitions and follows the header's account entry. Checks only the signed-out page, so it is not `@local-sign-in`. Moved from competitions: `competitions-account.ui.acceptance.spec.ts`, "visitor should be offered competitor sign-in or registration when opening their account" (removed 2026-11-30). Changed: wording only ("competitor" is "account"; the sign-in heading no longer says competitor). The merch-only entry is the `#7001` block, so this one does not repeat the flags.

#### account holder should see the details they changed, with an academy typed by hand, after signing back in

- Covers: `#5007`, `#5008`
- Oracle: the values the test sets itself: an account created with competitor details (male, blue belt, born 1990-05-15, no academy), a changed belt (Purple) and a typed academy `PW <token> Academy`. The expected values are those, not read from the app. The app spec: saved details are shown back, and the email shown is the one signed in with.
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. And an account holder signed in with a fresh account that has competitor details
  3. When the account holder changes their belt and says their academy is not listed and types its name
  4. And the account holder saves their details
  5. And the account holder signs out and signs back in with the same email
- Expected results:
  - Then the details show the changed belt
  - And the details show the academy that was typed
  - And the details show the email they signed in with
- Why: details that are lost between visits send an account holder to the sign-up with nothing filled in, and a typed academy is how a small club's members are counted together.

Test design: UI · @acceptance @bjjeire-competitions-on @local-sign-in · own account created with `accountProfile` `{ gender: 'MALE', belt: 'BLUE', dateOfBirth: '1990-05-15' }` (competitor details exist, so Details shows the full form), deleted afterwards · typed academy `PW <token> Academy`, so it does not depend on the gym seed · not mocked. Moved from competitions and merged: `competitions-account.ui.acceptance.spec.ts`, "competitor should see their saved profile again after signing back in" and "competitor should be saved with an academy typed by hand when theirs is not listed" (both removed 2026-11-30). Changed: both filled the whole form on a new account's create form, which now asks for names only, so the account starts with details through the API and the test edits them. They also proved the same thing, that a typed academy is saved and shown back, so one journey ends after signing back in. The sign-out and sign-in again are the visitor's own steps, not setup. Never press save on the seeded accounts.

#### account holder should be saved with a gym from the directory as their academy

- Covers: `#5008`
- Oracle: a gym from the app's test dataset, "Blackwater Valley BJJ", found by part of its name (`SEEDED_DIRECTORY_GYM_*` in `seeded.ts`, recorded there because a feature never imports another feature).
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. And an account holder signed in with a fresh account that has competitor details and no academy
  3. When the account holder says their academy is in the gym directory
  4. And the account holder searches for part of a seeded gym's name and picks it
  5. And the account holder saves their details
  6. And the account holder reloads Details
- Expected results:
  - Then the details show that gym as their academy
- Why: points are added up per academy; an account holder who cannot find their gym splits its points across spellings.

Test design: UI · @acceptance @bjjeire-competitions-on @local-sign-in · own account created with `accountProfile` (no academy), deleted afterwards · seeded gym · not mocked. After picking, the page shows "Selected: <gym name>", which is form state and proves nothing was saved. Step 6 reloads the Details page so the form is filled again from the API, and the Expected result reads that saved account. Chosen over signing out and back in (the typed-academy block does that) because a reload already forces a fresh read of the stored account, and the sign-in round trip is proven once there. Assert the gym by its name in the reloaded form (a saved gym academy is shown as a selected gym; the exact display is to confirm when generating) and never read "Selected: …" as the saved proof. Moved from competitions: `competitions-account.ui.acceptance.spec.ts`, "competitor should be saved with a gym from the directory as their academy" (removed 2026-11-30). Changed: the old journey filled a new account's create form, which no longer has these controls; the account now starts with details through the API and the academy is chosen by editing them. The same picker is reached at the first sign-up step in the `#7004` block, which gives no academy, so this is not a repeat.

#### account holder should see no medals and no competitions entered before any results

- Covers: `#5039`, `#3011`
- Oracle: the app spec ("Medals"): totals and competitions entered come from recorded results, which a fresh account has none of. The empty copy is the app's: "You have not entered a competition yet. Your medals will appear here."
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. And an account holder signed in with a fresh account that has a name
  3. When the account holder opens Details in their account
- Expected results:
  - Then the account shows 0 gold, 0 silver and 0 bronze
  - And the account says they have not entered a competition yet
- Why: a medal count that shows someone else's results, or invents some, makes the leaderboard look wrong to the person it is about.

Test design: UI · @acceptance @bjjeire-competitions-on @local-sign-in · own account with a name (the medals show on Details whenever competitions are on, with or without competitor details; the app's `ProfilePage` renders them for any loaded account) · deleted afterwards · not mocked. Moved from competitions: `competitions-account.ui.acceptance.spec.ts`, "competitor should see no medals and no competitions entered before any results" (removed 2026-11-30). Changed: the account no longer needs competitor details (the old step "saved a profile" is "a name"); the seeded medallist's history is the next block.

#### account holder should see their medals once results are recorded

- Covers: `#5039`
- Oracle: the seeded account `SEEDED_ACCOUNT_MEDALLIST` (Aoife Ní Bhriain): gold in the Gi female adult blue -64 kg division and silver in the No-Gi one of `acceptance-finished`.
- Steps:
  1. Given an account holder signed in as `medallist@acceptance.bjjeire.test`
  2. When the account holder opens Details in their account
- Expected results:
  - Then the medal totals show one gold, one silver and no bronze
  - And the competitions entered list Acceptance Finished with its gold and silver
- Why: the medal history is the one thing an account shows an account holder after the day.

Test design: UI · @acceptance @bjjeire-competitions-on @local-sign-in · seeded medallist and competition · not mocked · local and docker only. Never save or delete the seeded account: deleting it would anonymise the seeded medals until the next reseed. The empty-history block above stays. It shares a page with the `#7004` saved-details block, but proves a different rule, so they stay two blocks. Moved from competitions: the planned block "competitor should see their medals on their profile once results are recorded" (no test yet). Changed: "profile" is the account's Details; the sign-in is the account sign-in on the seeded email.

#### account holder should see no sign-ups before signing up for a competition

- Covers: `#5021`, `#3011`
- Oracle: the app's copy for an empty Sign-ups page ("You have not signed up for a competition yet.") and the rule that the page lists only the signed-in account's own sign-ups; a fresh account has none.
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. And an account holder signed in with a fresh account that has a name
  3. When the account holder opens Sign-ups in their account
- Expected results:
  - Then the sign-ups page says the account holder has not signed up for a competition yet
  - And no sign-up is listed
- Why: a sign-ups page that shows someone else's entries, or a blank page with no explanation, makes a new account holder think the site lost their entry.

Test design: UI · @acceptance @bjjeire-competitions-on @local-sign-in · own account with a name, deleted afterwards · not mocked · reached through the account's Sign-ups tab, which every account page shows while competitions are on. Moved from competitions: `competitions-sign-up.ui.acceptance.spec.ts`, "competitor should see no sign-ups before signing up for a competition" (removed 2026-11-30). Changed: the old test reached the list through the competition page's "My sign-ups" link because nothing else led there (competitions finding F23); the Sign-ups tab now does, so the journey starts in the account. It needs no competitor details. If the page turns out to need them, start from `accountProfile` instead. The `#7002` block proves the tab is shown; this one proves what it holds.

#### account holder should be able to create an account again with the same email after deleting their account

- Covers: `#5012`
- Oracle: the owner's defect report (2026-11-15) and the app spec (competitions BE2, "Deleting the account"): deletion removes the account and ends the session; signing in again with the same email starts a new, empty account, which asks for names only. The deleted account held competitor details, so "none of its details" is not vacuous.
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. And an account holder signed in with a fresh account that has competitor details
  3. When the account holder deletes their account
  4. And the account holder signs in again with the same email
- Expected results:
  - Then the visitor is offered to create their account
  - And the first name and last name are empty
  - And no competitor details are offered (date of birth, belt, gender, nationality or academy)
  - And no competitor details are shown as saved
  - And no "Saved." notice is shown
- Why: someone who deleted their account and comes back must not be locked out of competitions and the shop for good.

Test design: UI · @acceptance @bjjeire-competitions-on @local-sign-in · creates and deletes an account (`accountProfile`) · not mocked. As setup, the test waits until the API accepts a fresh sign-in for the email (the helper beside the spec, a bounded poll that writes nothing): a token issued in the deletion's own second is refused (competitions finding F24), which this scenario does not cover. Moved from competitions: `competitions-account.ui.acceptance.spec.ts`, "competitor should be able to sign up again with the same email after deleting their account" (removed 2026-11-30). Changed: the title says "create an account again", because the recreated account has no date of birth or affiliation and its form is names only (the old test expected the full competitor form, and fails). "None of the deleted account's details" is checked as four things, each an observable of the page: the create form is shown with empty first and last names; no competitor-details control is offered (date of birth, belt, gender, nationality, academy); no saved-details summary, incomplete notice or "Saved." notice is shown (absence only); and the deleted account's belt and academy text do not appear on the page. The date of birth is not checked as page text, because a date input's value is not text and a check for the ISO date could never fail; its absence is covered by the control being absent. Do not rely on the `#7003` block for the create form: that block signs in a never-seen email, this one proves a deleted one is released.

#### account holder should find no accessibility violations on their details

- Covers: none, a cross-cutting accessibility sweep; no requirement issue names it
- Oracle: WCAG 2.1 A and AA as run by the suite's axe sweep. The Details form holds the names, the nationality, date and belt inputs, the academy picker, the affiliation and contact fields, the medals and the delete action.
- Steps:
  1. Given BJJ Éire competitions are switched on
  2. And an account holder signed in with a fresh account that has competitor details
  3. When the account holder opens Details in their account
- Expected results:
  - Then the account's Details has no accessibility violations
- Why: Details is the first form an account holder edits; an unlabelled input stops a screen-reader user before they start.

Test design: UI · @acceptance @a11y @bjjeire-competitions-on @local-sign-in · `accounts.a11y.acceptance.spec.ts` (project `a11y`) · own account created with `accountProfile`, deleted afterwards · not mocked · scan after the form and the medals have loaded. Moved from competitions: the planned block "competitor should find no accessibility violations on the profile form" (`competitions.a11y.acceptance.spec.ts`, removed 2026-11-30). Changed: the old scan was of the create form that held the picker, date, gender and belt inputs. A new account's create form is now two name inputs, so those controls are scanned on Details of an account that has details. The names-only create form is not scanned; it reuses the same labelled field component, so its violations would show here as well.

#### client should be refused an account save when the date of birth is in the future

- Covers: none, validation bounds from the app's `SaveCompetitorDetailsCommand` with no requirement issue of their own
- Oracle: the app's rule (`bjjeire-java/specs/database-contracts/account.md`): the date of birth is required and in the past; a refusal is a 400 validation problem on the field. The date is computed by the test, two days after today, so the clock boundary cannot flip it.
- Steps:
  1. Given the environment has BJJ Éire competitions switched on
  2. And an account holder signed in with a new email
  3. When the account holder saves their account with a date of birth in the future
- Expected results:
  - Then the response is a validation problem naming the date of birth
  - And no account is saved
- Why: a date of birth in the future would put an account holder in the wrong division, or none, and onto a wrong public list.

Test design: API · @acceptance @bjjeire-competitions-on @local-sign-in · own account with no save, deleted afterwards · not mocked · the last step reads the account back and requires `saved` is still false. Body built with `accountBody(…, { details: { dateOfBirth } })`; the problem's field path is `CompetitorDetails.DateOfBirth` with error code `Past`, as observed on the live response (the app's Java path, not the camel-case `competitorDetails.dateOfBirth` of the request body). Moved from competitions: `competitions-profile.api.acceptance.spec.ts`, "client should be refused a profile save with an invalid value when <field> is <value>" (removed 2026-11-30). Changed: the loop had nine rows; one stays, and it is the one that now crosses the `competitorDetails` nesting. The other rows are in Rejected.

#### account holder should keep one account when saving it twice and signing in again with the same email

- Covers: `#5007`
- Oracle: the app spec (competitions BE2): the account holder's identity is the sign-in; two saves update one account, never create two; the second save's values win.
- Steps:
  1. Given the environment has BJJ Éire competitions switched on
  2. And an account holder signed in with a fresh account that has competitor details
  3. When the account holder saves the account again with a different name and the same competitor details
  4. And the account holder signs in again with the same email
- Expected results:
  - Then the account shows the second name
  - And the account is complete
- Why: a second save that creates a duplicate would split an account holder's sign-ups and orders across two people.

Test design: API · @acceptance @bjjeire-competitions-on @local-sign-in · own account created with `accountProfile`, deleted afterwards (also through the second sign-in's token) · not mocked. Moved from competitions: `competitions-profile.api.acceptance.spec.ts`, "competitor should keep one profile when saving it twice and signing in again with the same email" (removed 2026-11-30). Changed: "profile" is "account", the body nests the competitor fields under `competitorDetails`, and the second save sends them again. A save with no competitor details keeps the stored ones; that rule is owned by T2 `AccountIT` (see Rejected), so it is not asserted here. The `#7003` UI block proves the visitor sees one account; this owns update-not-duplicate.

#### client should be refused organiser-only routes with an account token when requesting <route>

- Covers: `#5037`, `#5004`, `#3013`
- Oracle: the app spec (accounts FR-006, competitions `#5037` and `#5004`): an account grants nothing the organiser's sign-in grants. An account's valid token is refused on writes to the directory and on the organiser's competition routes, as a 403 forbidden problem document: not accepted, not 401.
- Steps:
  1. Given the environment has BJJ Éire competitions switched on
  2. And an account holder signed in with a new email
  3. When the account holder requests <route>
- Expected results:
  - Then the request is refused as forbidden
- Why: an account is open to anyone with an email, now including every shopper, so one that can rewrite the directory or read a competition's sign-up list exposes the organiser's data and every entrant.

Test design: API · @acceptance @bjjeire-competitions-on @local-sign-in · data-driven over four rows: a new gym (`POST`, empty body), a deletion of a store (`DELETE`, an id that exists nowhere), the organiser competition list (`GET /api/v1/bjjeire-competition/admin`), a competition's sign-up list (`GET …/<id>/registration`, an id that exists nowhere, never a seeded one) · account token only, nothing created or removed even if the rule regressed · `expectProblem` 403 `urn:bjjeire:forbidden` · not mocked · raw requests, because a feature never imports another feature's client. Moved from competitions and merged: `competitions-competitor-access.api.acceptance.spec.ts`, "client should be refused changing a directory section with a competitor token when requesting <route>" (eight rows) and "client should be refused the organiser competition routes with a competitor token when requesting <route>" (five rows), both removed 2026-11-30. Changed: both proved one rule, that an account token is not an organiser token, so they are one block; the thirteen rows are cut to a thin environment check of one directory write, one directory delete, and the two organiser reads that expose other people's data. The other rows are in Rejected.

#### client should be refused the account routes without a token when requesting <route>

- Covers: `#5009`
- Oracle: the app spec's access rules (competitions BE2 and accounts User Story 1): the account's own details and competition history need the account's token; a request with none is refused as an unauthorised problem document. There is no public account page.
- Steps:
  1. Given the environment has BJJ Éire competitions switched on
  2. When a client with no token requests <route>
- Expected results:
  - Then the response is an unauthorised problem document
- Why: an account route that answers a request with no sign-in would expose a person's date of birth and address to anyone.

Test design: API · @acceptance @bjjeire-competitions-on · data-driven over `<route>`: the account's own details = `GET /api/v1/account/me`, a save = `PUT /api/v1/account/me` (no body), a deletion = `DELETE /api/v1/account/me`, the competition history = `GET /api/v1/account/me/competitions` · 401 `urn:bjjeire:unauthorized` · not mocked · the Given step proves the context carries no `authorization` header, because the deletion would remove a real account otherwise. Not `@local-sign-in`: no token is issued. Moved from competitions: `competitions-access.api.acceptance.spec.ts`, "client should be refused the competitor routes without a token when requesting <route>" (now retitled "…the registration routes…"). Changed: the four account rows move here; the `/api/v1/registration/me` row stays in competitions, whose scenario is retitled "…the registration routes…". The writer moves the rows and the title together, in one change.

## Held for a product decision

- **account holder should place an order signed in and see it in Orders, owned by their account** (`#7007`): paying at Stripe stays out of reach of the suite (`shop.md` § Held). T2 `AccountOrderIT` owns the rule.
- **visitor should sign in with their email and a code and have their account created** (`#5006`), **visitor should not get a second account when registering with an email that already has one** (`#5010`): moved from `competitions.md` Held on 2026-12-03 (app task T061). The account tenant's hosted pages exist in no environment yet (app tasks T005, T039); the local sign-in takes a typed email and no code, so neither could fail here. Owner: Ian. The signed-out account page of `#5006` is the planned block "visitor should be offered to sign in or create an account when opening their account".
- **account holder should be offered Return to payment for an unpaid order** (`#7008`): needs a seeded order awaiting payment inside its hold. Gap for the app seeder; the hold is a clock, so the seeded order would expire. T2 `AccountOrderIT` and T4 `account-orders-page.integration.test.tsx` own it.
- ~~**account holder should see a dispatched order's tracking reference and a refund** (`#7009`)~~: no longer Held. The 2026-12-02 seed added a dispatched and a refunded order for `buyer@acceptance.bjjeire.test`; see "Order history after fulfilment" under Planned.
- **account holder should see an order that was not paid in time as not paid** (`#7009`): the 2026-12-02 seed holds expired orders (`BJE-20261201-ABNDND`, `-LATEPD`), but both are guest orders under emails that have no seeded account (`abandoned@…`, `late@…`), so a run would have to create an account on a seeded guest's email, and parallel workers would collide on it. Gap for the app seeder: an expired order owned by the buyer account (the order page says "Not paid" and "This order was not paid in time, so its items went back on sale. Nothing was charged."). Planned 2026-12-02, no block until seeded.
- **account holder should see an order mail link open the order** (`#7018`): needs a confirmed order and Mailpit. T2 `AccountOrderIT`, `OrderWebhookIT` and `OrderAdminIT` own the links. What the link opens is planned above (app slice 4).
- **Product decision for the user: should the academy picker show a gym's county?** (mutation audit 2026-12-01, `specs/mutation/2026-12-01-accounts.md`) The picker shows only the gym name, so two directory gyms with the same name in different counties look identical. The product spec (competitions BE2, "Academy") says only that the picker "searches every directory gym by name"; it does not say what an option shows. The app session recommends yes: Irish gyms often share names across counties and the directory already stores the county (confirmed 2026-12-01: `Gym.county` in `src/bjjeire-api/.../gym/Gym.java`, `GymDto.county` is `@NotNull`, and the gym list route takes a `county` filter). No data change is needed, so what remains is an app `/spec` decision on showing the county on the option, and two seeded gyms with the same name in different counties (gap for the app seeder). No scenario until decided. To test it, a T6 block would pick one of two same-named gyms by county.
- ~~**Data export and organiser account tools** (`#7028`, `#7030`, `#7031`)~~: no longer Held. User Story 7 shipped and is planned under "Organiser account tools"; User Story 6 was built in the app on 2026-12-03 and is planned under "Download my data". Earlier note: on the app's T6 list, but User Stories 6 and 7 are designed and not built (checked 2026-12-03 in `bjjeire-java/specs/features/accounts.md` Status and `specs/stc/accounts/spec.md`, where each is "Planned"). No block until they ship. When they do: export is a download of the signed-in account's own data (assert the seeded medallist's name appears, never another account's), and the organiser blocks need the organiser sign-in plus a fresh account created by the test, never a seeded one. `#7029` (export holds nobody else's data) and `#7032` (organiser-only refusals) stay T2.
- **Re-checked 2026-12-02: the dispatched and refunded blockers are gone** (second shopper, `acceptance-order-states.json`); the awaiting-payment blocker stands, since no seeded order is awaiting payment. **Re-checked 2026-12-01, blockers unchanged (superseded for dispatched and refunded orders by the line above).** `seeder/data-test/orders/acceptance-orders.json` holds two orders, both CONFIRMED and PAID with no refund (`BJE-20260121-ACCNT1`, `BJE-20260110-GUEST1`): no awaiting-payment, dispatched or refunded order exists, so the `#7008` return to payment and `#7009` tracking and refund blocks stay Held. The app's user stories 5 to 7 (`#7021`–`#7034`) are still not built.

## Rejected

Recommendations for `bjjeire-java`; none is a test here.

- One account entry only while competitions or merch is on, and no entry, no page and 404 on every account route while both are off · T2 · #7001 · `BjjEireCompetitionFeatureOffIT`, `AccountFeatureGateFilterTest` · Why not T6: every flag combination is a matrix; the stack the suite reaches has both on and the flags are pinned in the browser
- Sign-ups only with competitions, Orders only with merch, and the hidden section's address redirecting · T4 · #7002 · `app-routes.integration.test.tsx`, `account-page.integration.test.tsx` · Why not T6: needs flags off; the sections journey is already one block
- No password field and no "forgot password" or reset link when signing in to the account, with sign-in by email and code only · T4 + preview · #7016 · `src/bjjeire-app/src/pages/__tests__/account-page.integration.test.tsx` ("given a signed-out visitor, when they open their account, then the sign-in explains the email code and never asks for a password", asserts no `input[type="password"]`); the account tenant's hosted page by the preview check in `docs/account-operations.md` · Why not T6: the suite reaches only the local sign-in, a typed email form that never had a password, so the scenario could not fail for the real hosted sign-in, which is the account tenant's page. Planned 2026-12-01 and withdrawn before it was committed
- Page title "My account | BJJ Éire", sign-in text "Sign in to your account" and the delete warning wording · T4 · #7002 · `account-page.integration.test.tsx` · Why not T6: wording of static copy, no visitor journey the sections block does not already see
- Names required, at most 60 characters and stored trimmed · T1/T2 · #7003 · `SaveAccountCommandTest`, `AccountIT` · Why not T6: field validation values
- A save without competitor details keeps the stored ones, and `profileComplete` reads the competitor details · T2 · #7004 · `AccountIT` · Why not T6: an API rule the visitor cannot see
- Eligibility rules unchanged after the rename · T1/T2 · #7004 · `EligibilityTest`, `RegistrationIT` · Why not T6: `competitions-sign-up` scenarios already prove the divisions a competitor is offered
- Checkout for an account not saved yet says the order is not kept in it; an expired token answers 401 and the organiser's token 403 · T4/T2 · #7006, #7007 · `basket-checkout.integration.test.tsx`, `AccountOrderIT` · Why not T6: needs a broken token or an unsaved account at checkout, and the order is not created at T6
- Newest-first order, 100 per page, more than one page of orders and the empty Orders message · T2/T4 · #7008 · `AccountOrderIT`, `account-orders-page.integration.test.tsx` · Why not T6: one seeded order cannot show an order of two; paging and empty are MSW states
- An order linked to another account, a guest order or an unknown id reads "This order is not in this account" · T2/T4 · #7010 · `AccountOrderIT`, `account-orders-page.integration.test.tsx` · Why not T6: the Coverage table assigns it to the app repo, and needs a second account's order
- Paid, awaiting and not-paid return states, polling every 2 seconds, the basket emptying, and 24-hour-old sessions · T2/T4 · #7011 · `AccountOrderIT`, `checkout-complete-page.integration.test.tsx` · Why not T6: needs a real Stripe session or a clock
- A paid order waiting to be sent (`BJE-20261201-SENDAA`) and the guest order `BJE-20261201-SENDBB` · T4 · #7009 · `account-orders-page.integration.test.tsx` · Why not T6: SENDAA reads "Confirmed" like `BJE-20260121-ACCNT1`, which the `#7009` block already opens; no new visitor-visible rule
- Every field of an order's card and detail page · T3/T4 · #7009 · `order-details` component test, `account-orders-page.integration.test.tsx` · Why not T6: field-by-field rendering; the order block names the seeded order the visitor came for
- Invalid-value loop for an account save (`competitions-profile.api` loops it today), except the date of birth in the future, which stays as a block · T1/T2 · #7003 · `SaveAccountCommandTest`, `AccountIT` · Why not T6: every invalid value is a lower-tier matrix. The rows that go are first name blank and 61 characters, last name blank, nationality `XX1`, date of birth missing, affiliation 81 characters, phone `abc` and a gym id that exists nowhere
- An account holder with no academy and no affiliation, and one who clears an academy they had (competitions "competitor should be saved with no academy and no affiliation when they choose neither", never moved) · T1/T2 · #5008 · `profile-form.unit.test.ts` ("given each academy choice, when saved, then the command names the gym, the typed name, or no academy"), `AccountIT` · Why not T6: the third mode of one picker, no seeded data and nothing a visitor sees that the directory and typed academy blocks do not; the mapping to no academy is a unit rule and storing it is an API rule
- An unsaved account's first read: not complete, shows the sign-in email, has no name, and reading it creates nothing (competitions "competitor should get an empty incomplete profile with their sign-in email before saving one", `competitions-profile.api.acceptance.spec.ts`, removed 2026-11-30) · T2 · #5007 · `AccountIT` · Why not T6: a status and a body shape the visitor cannot tell from the create form, which the `#7003` block already opens for a fresh email
- The organiser-only routes the account-token check leaves out: a new event, competition and store (`POST`), a deletion of a gym, event and competition, a new competition, a competition cancellation and a team-name merge (rows of the removed competitions scenarios "…changing a directory section with a competitor token…" and "…the organiser competition routes with a competitor token…") · T2 · #5037, #5004, #3013 · `WriteAuthorizationIT` and the organiser routes' integration tests · Why not T6: the same rule on more routes; `WriteAuthorizationIT` owns the catch-all write rule per collection, and the block keeps one write, one delete and the two organiser reads

- The academy picker lists each directory gym once (a duplicate gives two identical options and a React key clash) · T4 · #5008 · `profile-page.integration.test.tsx` · Why not T6: a list-shape rule that a mocked multi-page response proves exactly; the mutation audit 2026-12-01 found the four list-shape mutants (`drop-first`, `drop-last`, `duplicate-first`, `reverse`) survive. Covered at T4 (checked 2026-12-01): "given a gym directory over several pages, when the competitor searches, then every matching gym is offered exactly once" in `src/bjjeire-app/src/pages/__tests__/profile-page.integration.test.tsx`; the `#5008` T4 row of `specs/stc/competitions/traceability.md` names it and `getAllDirectoryGyms`. It is on the app branch `004-accounts-orders-us4`, uncommitted and not merged. The "pages 1, 2 and 3 each requested" part of the test body was not read here
- The "sign-in did not confirm your email" notice on Orders for a token with no email claim · T4/T2 · #7013 · UI: `account-orders-page.integration.test.tsx` ("Account orders and the verified email (#7013)"); API: `GuestOrderLinkIT` (`shouldListOnlyOwnedOrdersAndSayTheEmailIsUnverifiedWhenTheTokenHasNoEmail`), not `AccountOrderIT` · Covered in the app repo · Why not T6: the local sign-in always issues the email claim, so the state is unreachable without a mock
- Whether an inactive gym can be an academy (resolved 2026-12-01: no) · T2 · #5008 · `AccountIT.shouldRefuseAGymThatIsNotPublicInTheDirectory` (a gym that is not public is refused), `AccountIT.shouldKeepAChosenGymThatHasSinceLeftTheDirectory` (a gym chosen while active stays on the profile after it leaves the directory) · Why not T6: the refusal is an API rule. The picker lists only the public directory (the gym list API returns active gyms only), so "the picker never offers an inactive gym" is visitor-visible, but proving it needs a seeded inactive gym, which is a gap for the app seeder, and it is the same gym-list rule the app already owns. Not worth a block until such a gym is seeded for another reason. The living spec now says it (checked 2026-12-01): `bjjeire-java/specs/features/competitions.md` (BE2, "Academy") reads "Only gyms the public directory shows, the active ones, can be chosen: the API refuses any other gym id. A gym chosen while active stays on the profile if it later leaves the directory", and "each gym offered once however many pages the directory takes". On the app branch `004-accounts-orders-us4`, uncommitted
- Released orders: their release on deletion, its audit, retention and the organiser fulfilling a released order without an account link · T2 · #7023, #7025, #7026 · `OrderReleaseIT`, `AccountDeletionIT` · Why not T6: the Spec Kit Acceptance Coverage lists them as lower-tier; they are API and database rules, and the `#7024` block already shows the visitor the result (a released order never in a new account)
- Deletion refused while a competition sign-up is open, and an open order that does not block deletion · T2/T4 · #7027 · `AccountDeletionIT`, `OrderReleaseIT`, `account-page.integration.test.tsx` · Why not T6: the account fixture forbids creating a sign-up (it takes a seeded place and blocks deleting the account), and a paid order needs Stripe
- Inactivity warning mail and deletion after the inactivity period · T2 · #7033, #7034 · `AccountInactivitySweepIT` (fixed clock) · Why not T6: depends on time passing; a fixed clock is a T2 tool

## Findings

- **Planning pass 2026-12-03: no new T6 block.** Every shipped T6 issue of the app's Acceptance Coverage (`#7001`–`#7004`, `#7006`, `#7008`, `#7009`, `#7011`, `#7012`, `#7016` (below T6, see Rejected), `#7018`, `#7021`, `#7022`, `#7024`) has a block above, including the deletion blocks and the order-history blocks already in the working tree. `#7028`, `#7030` and `#7031` were Held when this was written; User Stories 6 and 7 were built on 2026-12-03 and now have blocks under "Download my data" and "Organiser account tools" (re-planned 2026-12-03, no new block needed). No browser exploration: the planner MCP browser pins flags off and the signed-in account pages are not reachable from it (as recorded in the last finding); the plan rests on the app spec and seeds.

- **Product spec stale.** `bjjeire-java/specs/features/accounts.md` § Sections says "In this release Orders says 'Your merch orders will appear here.'; the list comes with User Story 2". User Story 2 is shipped, and the list is the orders list. Expected the Sections text to describe the orders list; the empty text applies only to an account with no orders. Not encoded.
- **Requirement ids not real yet.** `specs/stc/accounts/spec.md` says the epic and issues "do not exist yet". `Covers:` cites the provisional `#7001`–`#7034`; replace them when the GitLab issues exist.
- **Title promises more than the seed can show (resolved 2026-11-30).** `#7008` "newest first" cannot be proved with one seeded order, and `#7011` "only the order number and payment state" was asserted only for the not-found state. Both titles are narrowed above to what their steps prove; ordering and the paid state stay with T2/T4 (see Rejected).
- **`#7001` block ran on no stack (fixed 2026-11-30).** It skipped on the Docker stack, which has both flags on. The entry reads the browser's flags, so the block now pins merch on and competitions off in the browser and runs everywhere. Confirmed when generated (2026-11-30, Docker stack): the test's `/api/` requests are `GET /api/v1/featureflag` and the home page's event list, and none to an account route, and its describe registers no flag read, so it runs on any environment.
- **The competitions scenario "visitor should see no account entry when BJJ Éire competitions are switched off" contradicted the either-flag rule.** Its title says no account entry when BJJ Éire competitions are off, but with `Merch` on the entry exists. It passed only because the browser's default pin has `Merch` off. Its replacement is in `competitions.md` (see its Planned section and the note on UI 34): worded for both flags off, with both pinned in the test.
- **Account sign-in copy contradicts the delete-and-return rule.** The app's `errors.signedOut` (`config/content/account.ts`) says "If you deleted your account, it cannot be used again.", while the app spec says signing in again with the same email starts a new account (`#5012`). The sentence is shown only to a stale session, so the two can both hold, but a visitor who reads it may stop trying. Expected: copy that does not say the account cannot be used again. Not encoded; the re-create block asserts the working path.
- **Moved (2026-11-30).** The competitions scenario "client should be refused the competitor routes without a token when requesting <route>" refused `/api/v1/account/me` (read, save, delete) and `/me/competitions`, which are account routes, beside `/api/v1/registration/me`, a sign-up route. The four account rows are now API scenario 4 here; the competitions scenario keeps the registration row and is retitled "…the registration routes…".
- **US4 status corrected (2026-12-01).** The earlier reconciliation read "stories 1 to 4 shipped" from `bjjeire-java/specs/features/accounts.md`, whose Status says shipped, while the Docker stack still ran the older build. US4 (`#7016`, `#7018` built, `#7017` preview only) was then deployed on the Docker stack on 2026-12-01 and the suite stayed green (548 acceptance, 184 API, 40 a11y). App task T039 (the tenant's email-code flow, T005) is open.
- **US4 criteria (from the app spec and `specs/stc/accounts/`).** `#7016`: sign in by email and a code, an account created for a new address which then asks for a name, no password anywhere (FR-009, FR-007). `#7017`: wrong, expired (10 minutes) or reused codes refused, wrong codes slowed; the account tenant's, checked in preview only. `#7018`: every order mail's "View your order" opens `/account/orders/{id}`; signed out it shows sign-in first and then the order on the same address; signed in with another email it says the order is not in this account and offers "Sign in with another email". Nothing is added to or changed in the criteria of US1 to US3.
- **Local sign-in is unchanged after the US4 deploy (read 2026-12-01).** US4 was deployed on the Docker stack on 2026-12-01, the suite stayed green (548 acceptance, 184 API, 40 a11y), and local sign-in was unchanged. In the app working tree, `LocalSignInController` still serves `POST /api/v1/local-sign-in` (organiser, no body) and `POST /api/v1/local-sign-in/account` (`{email}`), on `ApiRoutes.LOCAL_SIGN_IN` and `LOCAL_ACCOUNT_SIGN_IN`. `src/lib/account-auth.ts` still keys the session `bjjeire.localCompetitorSession` (`{accessToken, expiresAt}`) and posts to `…/local-sign-in/account`. The app spec says the local sign-in "takes a typed email and no code". The account sign-in page keeps the heading "Sign in to your account" and the button "Sign in or create an account" (`account-sign-in-gate.tsx`, `config/content/account.ts`). What changed: the non-local message now describes the email code, while the local stack shows the separate "Local development: sign in by typing any email address…" message; the order page gains "This order is not in this account…" with "Sign in with another email" (`config/content/merch.ts`), which signs out through the same `session.signOut`, and the app clears cached account data on sign-out. The `src/api/support/local-sign-in.ts` helpers, the `account` and `organiser` fixtures, `seedLocalSession` and the existing accounts, competitions and admin specs need no change. I could not read a git diff, so "unchanged" is the working tree against the suite's current use, not against the last commit.
- **US4 at T6.** US4 was deployed on the Docker stack on 2026-12-01 and its scenarios are implemented: scenarios 22 to 25, the four `#7018` blocks (sign-in from an order link then the order, the signed-out order link, the other-email order link, and the switch, which proves the sign-out by reopening the order link). The no-password block (`#7016`) was removed as below T6 (see Rejected). Not T6: the code checks (`#7017`), the account-creation-from-first-sign-in step beyond the existing `#7003` blocks, and mail content.
- **Browser exploration not done.** The planner MCP browser pins flags off, so no signed-in page was reachable. The 2026-11-30 plan comes from the app source (`ProfilePage.tsx`, `profile-form.tsx`, `competitor-details-step.tsx`, `SignUpPage.tsx`, `config/content/account.ts`), the product spec and the specs. Selectors, copy and the `competitorDetails` problem path were confirmed when the blocks were generated.
