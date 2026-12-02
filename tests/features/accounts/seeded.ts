import type { AccountDto } from '@api/features/accounts/accounts.types';
import { partialNameOf } from '../common/testdata/seeded/partial-name';

// Seeded accounts and orders from the app repo's test dataset (`bjjeire-java/seeder/data-test/accounts/` and
// `orders/acceptance-orders.json`). Shared by every run: assert them, never change them.

/** `acceptance-medallist.json`: an account with complete competitor details. */
export const SEEDED_ACCOUNT_MEDALLIST: AccountDto = {
  email: 'medallist@acceptance.bjjeire.test',
  firstName: 'Aoife',
  lastName: 'Ní Bhriain',
  competitorDetails: {
    middleName: null,
    nationality: 'IE',
    dateOfBirth: '1994-08-21',
    gender: 'FEMALE',
    belt: 'BLUE',
    academy: { gymId: null, name: 'Liffey BJJ' },
    affiliation: 'Atlantic Alliance',
    phone: null,
    address: null,
  },
  profileComplete: true,
  saved: true,
};

/**
 * `SEEDED_ACCOUNT_MEDALLIST`'s competitor details as the Details form displays them, written from the app's source and
 * not read from the page: the nationality is the label of the option the select shows, `Intl.DisplayNames(['en'], {
 * type: 'region' }).of('IE')` in `profile-form.tsx`; the gender and belt are `genders` and `belts` in
 * `config/content/bjjeire-competitions.ts`; the date of birth is the value of the form's date control (`type="date"`),
 * ISO, because the browser draws that control in its own locale format and the DOM does not expose the drawn text.
 */
export const SEEDED_ACCOUNT_MEDALLIST_SHOWN = {
  nationality: 'Ireland',
  dateOfBirth: '1994-08-21',
  gender: 'Female',
  belt: 'Blue',
} as const;

/**
 * The medallist's medal history, worked out from the seed: `bjjeire-competitions/acceptance-finished.json` records
 * registration `acce77000000000000000406` (account `acce66000000000000000001`, the medallist) as gold of the Gi female adult
 * blue -64 kg division, and `acce77000000000000000413` (same account) as silver of the No-Gi one, from
 * `bjjeire-competition-registrations/acceptance-finished.json`. No bronze. One competition entered.
 */
export const SEEDED_MEDALLIST_HISTORY = {
  totals: { gold: 1, silver: 1, bronze: 0 },
  competition: { name: 'Acceptance Finished', gold: 1, silver: 1, bronze: 0 },
} as const;

/** `acceptance-shopper.json`: an account with a name and no competitor details. It owns `SEEDED_ORDER_SHOPPER`. */
export const SEEDED_ACCOUNT_SHOPPER: AccountDto = {
  email: 'shopper@acceptance.bjjeire.test',
  firstName: 'Seán',
  lastName: 'Ó Briain',
  competitorDetails: null,
  profileComplete: false,
  saved: true,
};

/** `acceptance-orders.json`: the shopper's confirmed, paid order. Amounts in cents, as the seed holds them. */
export const SEEDED_ORDER_SHOPPER = {
  /** The order's `id` in `acceptance-orders.json`. The route `/account/orders/:id` takes this, not the number. */
  id: 'acce77000000000000000001',
  number: 'BJE-20260121-ACCNT1',
  status: 'CONFIRMED',
  lines: [{ productName: 'Harp Rashguard', sizeId: 'M', quantity: 1, unitPriceCents: 4500 }],
  itemsCents: 4500,
  deliveryCents: 650,
  totalCents: 5150,
  currency: 'EUR',
  /**
   * The seed's `createdAt` is 2026-01-21T09:55:00Z. The orders list (`AccountOrdersPage.tsx`, `PLACED`) formats it with
   * `Intl.DateTimeFormat('en-IE', { dateStyle: 'medium', timeZone: 'Europe/Dublin' })` and `placedOn` writes
   * "Placed <date>", so "Placed 21 Jan 2026" (in January Dublin is UTC, so the day does not move).
   */
  placedOn: '21 Jan 2026',
  /** `totalCents` 5150 as euros, the way the page writes a price. */
  totalText: '€51.50',
  /** Written by hand from the seed's cents, the way the order page writes a price. */
  unitPriceText: '€45.00',
  itemsText: '€45.00',
  deliveryText: '€6.50',
  /**
   * The address block's lines in order, as the app's `order-details.tsx` prints them: name, `line1`, `line2` when
   * present, then `<town>, <county>` on one line, the postcode, and the country named by `checkout.countries` in
   * `config/content/merch.ts` (`IE` is "Republic of Ireland", `GB` "Northern Ireland").
   */
  addressLines: ['Seán Ó Briain', '1 Shop Street', 'Galway, Galway', 'H91 E2K3', 'Republic of Ireland'],
  address: {
    name: 'Seán Ó Briain',
    line1: '1 Shop Street',
    town: 'Galway',
    county: 'Galway',
    postcode: 'H91 E2K3',
    country: 'IE',
  },
} as const;

/** `acceptance-buyer.json`: a second shopper with basic details only. It owns the dispatched, refunded and paid orders of `acceptance-order-states.json`. */
export const SEEDED_ACCOUNT_BUYER: AccountDto = {
  email: 'buyer@acceptance.bjjeire.test',
  firstName: 'Niamh',
  lastName: 'Ní Dhónaill',
  competitorDetails: null,
  profileComplete: false,
  saved: true,
};

/**
 * `acceptance-order-states.json`: the buyer's dispatched order (`dispatchedAt` 5 days before a seed run). Amounts in
 * cents, as the seed holds them; `*Text` is written by hand from them, the way the order page writes a price.
 */
export const SEEDED_ORDER_DISPATCHED = {
  number: 'BJE-20261201-DSPTCH',
  status: 'DISPATCHED',
  trackingReference: 'AN123456789IE',
  lines: [
    { productName: 'Logo T-Shirt', sizeId: 'M', quantity: 2, unitPriceCents: 2500 },
    { productName: 'Competition Shorts', sizeId: 'M', quantity: 1, unitPriceCents: 3500 },
  ],
  itemsCents: 8500,
  deliveryCents: 650,
  totalCents: 9150,
  currency: 'EUR',
  totalText: '€91.50',
} as const;

/** `acceptance-order-states.json`: the buyer's order refunded in full (`refund.completedAt` 3 days before a seed run). */
export const SEEDED_ORDER_REFUNDED = {
  number: 'BJE-20261201-RFNDED',
  status: 'REFUNDED',
  totalCents: 5150,
  totalText: '€51.50',
} as const;

/**
 * A gym from the gym directory, for the Details academy picker. Recorded here, not imported, because a feature never
 * imports another feature: it is `SEEDED_GYM_BLACKWATER_VALLEY` in `tests/features/gyms/seeded.ts`, from the app's test
 * dataset (`bjjeire-java/seeder/data-test/gyms/blackwater-valley-bjj.json`). Update both when the seed changes.
 */
export const SEEDED_DIRECTORY_GYM_NAME = 'Blackwater Valley BJJ';
export const SEEDED_DIRECTORY_GYM_PARTIAL_NAME = partialNameOf({ name: SEEDED_DIRECTORY_GYM_NAME }, 'Blackwater');

/**
 * The seeded open competition, for the first sign-up step. Recorded here, not imported, because a feature never imports
 * another feature: it is `SEEDED_BJJEIRE_OPEN` in `tests/features/competitions/seeded.ts`, from the app's test dataset
 * (`bjjeire-java/seeder/data-test/bjjeire-competitions/acceptance-open.json`, registration open from 7 days before a seed
 * run to 30 days after it). Update both when the seed changes.
 */
export const SEEDED_OPEN_COMPETITION = {
  slug: 'acceptance-open',
  name: 'Acceptance Open',
  date: '2035-06-02',
} as const;

/**
 * Fixed competitor details for the first sign-up: male, blue belt, born 1990-01-01, so 45 on the competition day
 * (`SEEDED_OPEN_COMPETITION.date`, 2035-06-02): Adult, Master 1 and Master 2 are open to them.
 */
export const FIRST_SIGN_UP_DETAILS = {
  nationality: 'IE',
  gender: 'MALE',
  belt: 'BLUE',
  dateOfBirth: '1990-01-01',
} as const;

/**
 * The divisions `FIRST_SIGN_UP_DETAILS` may enter at `acceptance-open`, copied from the seed file
 * `bjjeire-java/seeder/data-test/bjjeire-competitions/acceptance-open.json`, never worked out from the API's divisions
 * (which would re-implement the app's eligibility rule here). Exactly one of its five divisions fits: id
 * `acce99000000000000000102` is `GI`, `MALE`, `ADULT`, `BLUE`, `-82.3 kg`. The other four differ in gender, belt or age
 * category (`101` white, `103` female, `104` Master 1 purple no-gi, `105` female). `label` is how the sign-up page writes
 * a division (`divisionLabel` in the app's `features/registrations/utils/registration-format.ts`: discipline, gender, age category, belt and weight class, joined by " · ").
 * Update when the seed's divisions change; the eligibility rule's boundaries stay with the app's `EligibilityTest`.
 */
// Records the same division as competitions' `SEEDED_BJJEIRE_OPEN_BLUE_BELT_MALE_DIVISIONS` (a feature never imports
// another): both must change together when the seed changes.
export const SEEDED_OPEN_COMPETITION_ELIGIBLE_DIVISIONS = [
  { id: 'acce99000000000000000102', label: 'Gi · Male · Adult · Blue · -82.3 kg' },
] as const;

/**
 * The seeded merch product an account holder puts in the basket, and a size the seed holds stock for. Recorded here, not
 * imported, because a feature never imports another feature: it is `SEEDED_PRODUCT_HARP_RASHGUARD` and
 * `SEEDED_RASHGUARD.inStockSize` in `tests/features/stores/seeded.ts`, from the app's test dataset
 * (`bjjeire-java/seeder/data-test/merch/`, S, M and L have stock, XL has none). Update both when the seed changes.
 */
export const SEEDED_PRODUCT_RASHGUARD = { slug: 'harp-rashguard', name: 'Harp Rashguard', inStockSize: 'M' } as const;
