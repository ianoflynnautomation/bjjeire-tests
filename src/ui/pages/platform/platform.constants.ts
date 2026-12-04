import { HEADER_TEST_IDS } from '../sections/header.constants';

/** The header's page links on a stack with BJJ Éire competitions and merch on, in order (platform spec FR-001). */
export const PLATFORM_NAV_LINK_NAMES = ['Competitions', 'Shop', 'About'] as const;

/** The directory's entries, retired from the header and the footer (platform spec User Story 1). */
export const RETIRED_DIRECTORY_LINK_NAMES = ['Gyms', 'Events'] as const;

/** The directory's address prefixes: no link in the header, footer or a page's main area starts with one. */
export const RETIRED_DIRECTORY_PATHS = ['/gyms', '/events', '/stores'] as const;

/** The only second-level headings (one region each) on the pages that kept a list: no directory section below them. */
export const PLATFORM_SECTION_HEADINGS = { competitions: 'BJJ Éire competitions', shop: 'BJJ Éire merch' } as const;

export const PLATFORM_TEST_IDS = {
  directoryListItem: 'competitions-list-item',
  competitionsSearch: 'competitions-page-search',
  featuredCard: 'bjjeire-competitions-featured-card',
  featuredSection: 'bjjeire-competitions-featured',
  desktopLinks: HEADER_TEST_IDS.desktopLinks,
  navigation: HEADER_TEST_IDS.navigation,
  merchSection: 'merch-featured',
  merchCardName: 'merch-card-name',
  storeCard: 'stores-list-item',
  storesSearch: 'stores-page-search',
} as const;

/** The home address lands on the first live page: Competitions while BJJ Éire competitions are on (platform spec FR-004). */
export const COMPETITIONS = { route: '/competitions' } as const;

export const HOME_LANDING = { route: '/competitions', heading: 'BJJ Competitions' } as const;

export const PLATFORM_COMPETITION_COPY = {
  viewLinkPrefix: 'View competition: ',
  signUp: 'Sign up',
  signUpHeadingPrefix: 'Sign up for',
} as const;

export const PLATFORM_SIGN_UP_TEST_IDS = {
  competitionSignUpLink: 'bjjeire-competition-sign-up-link',
  signUpHeading: 'sign-up-page-heading',
  signUpDivisionOption: 'sign-up-page-division-option',
} as const;

/** Shop's address and heading (platform spec User Story 3). */
export const SHOP = { route: '/shop', heading: 'Shop', oldSearchRoute: '/shop?search=aran' } as const;

/** Old directory addresses, one per retired area (platform spec User Story 2). */
export const OLD_DIRECTORY_LINKS = [
  { label: 'to a gym', address: '/gyms/some-old-gym' },
  { label: 'to Events', address: '/events' },
  { label: 'to a store', address: '/stores/some-old-store' },
] as const;

/** The closure page the old addresses land on (platform spec User Story 2). */
export const DIRECTORY_CLOSED = {
  route: '/directory-closed',
  heading: 'The BJJ Éire directory has closed',
  competitionsLink: 'See BJJ Éire competitions',
  shopLink: 'Visit the BJJ Éire shop',
} as const;

export const DIRECTORY_CLOSED_TEST_IDS = {
  page: 'directory-closed-page',
  competitionsLink: 'directory-closed-competitions-link',
  shopLink: 'directory-closed-shop-link',
} as const;

/** About's address, a page that stays live without the directory. */
export const ABOUT = { route: '/about' } as const;

/** The profile (`/account/profile`) and its academy field: the app's copy (`config/content/account.ts`) and test ids. */
export const PLATFORM_PROFILE = { route: '/account/profile' } as const;

export const PLATFORM_PROFILE_COPY = {
  heading: 'My details',
  academy: 'Academy',
  academyTyped: 'I train at an academy',
  academyNone: 'No academy',
  academyName: 'Academy name',
  suggestions: 'Academy names other competitors have used',
  academyChoices: ['I train at an academy', 'No academy'],
} as const;

export const PLATFORM_PROFILE_TEST_IDS = {
  root: 'competitor-profile-page',
  submit: 'competitor-profile-submit',
  formNotice: 'competitor-profile-form-notice',
  academyOption: 'competitor-profile-academy-option',
} as const;
