/** App routes for the organiser's admin area (`bjjeire-app/src/config/paths.ts`). Its tabs keep their own addresses. */
export const ADMIN_ROUTES = {
  overview: '/admin',
  competitions: '/admin/competitions',
  shop: '/admin/shop',
} as const;

/** The organiser sign-in gate every admin address shows until the organiser signs in (`admin-sign-in-gate.tsx`). */
export const ADMIN_SIGN_IN = {
  testId: 'bjjeire-competition-admin-sign-in',
  buttonTestId: 'bjjeire-competition-admin-sign-in-button',
} as const;

/** Test ids of the admin frame and overview (`bjjeire-app/src/constants/adminDataTestIds.ts`). */
export const ADMIN_TEST_IDS = {
  tabs: 'admin-tabs',
  overview: 'admin-overview',
  count: 'admin-overview-count',
  countValue: 'admin-overview-count-value',
  openFilterNotice: 'admin-open-filter-notice',
  signOut: 'admin-sign-out',
} as const;

/** The Competitions tab's list (`bjjeire-competition-admin-list*` test ids) and the copy of its open-for-sign-up filter. */
export const ADMIN_COMPETITION_LIST = {
  listItemTestId: 'bjjeire-competition-admin-list-item',
  statusTestId: 'bjjeire-competition-admin-list-item-status',
  draftStatus: 'Draft',
  openFilterNotice: 'Showing competitions open for sign-up.',
} as const;

/**
 * What each tab's own screen shows once loaded. The screens belong to the competitions and stores slices, so only their
 * test ids are named here, enough to show the tab opened and loaded.
 */
export const ADMIN_TAB_SCREENS = {
  Overview: ADMIN_TEST_IDS.overview,
  Competitions: 'bjjeire-competition-admin-list',
  Shop: 'merch-admin-list',
} as const;

/** The tabs the flags allow, as the tab bar names them. */
export const ADMIN_TAB_NAMES = ['Overview', 'Competitions', 'Shop'] as const;

/**
 * The overview's four counts: the link text, and the list each one leads to (the address the app gives the link).
 * `list` names the organiser list whose total the count must equal.
 */
export const ADMIN_COUNTS = {
  awaitingDispatch: {
    label: 'Orders paid but not yet dispatched',
    href: '/admin/shop?tab=orders&status=CONFIRMED',
  },
  unsettledRefunds: {
    label: 'Refunds pending or failed',
    href: '/admin/shop?tab=orders&refund=unsettled',
  },
  openForSignUp: {
    label: 'Competitions open for sign-up',
    href: '/admin/competitions?open=true',
  },
  awaitingPayment: {
    label: 'Sign-ups awaiting payment',
    href: '/admin/competitions/awaiting-payment',
  },
} as const;

export type AdminCountKey = keyof typeof ADMIN_COUNTS;
