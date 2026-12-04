export const TEST_IDS = {
  cardName: 'competition-card-name',
  emptyState: 'no-data-state',
  header: 'competitions-page-header',
  headerTitle: 'competitions-page-header-title',
  headerTotal: 'competitions-page-header-total',
  listItem: 'competitions-list-item',
  search: 'competitions-page-search',
  searchInput: 'search-input',
} as const;

export const COMPETITION_CARD_TEST_IDS = {
  date: 'competition-card-date',
  description: 'competition-card-description',
  name: 'competition-card-name',
  organisation: 'competition-card-organisation',
  tags: 'competition-card-tags',
  tagItem: 'competition-card-tag-item',
  websiteButton: 'competition-card-website-button',
  registerButton: 'competition-card-register-button',
} as const;

export const WEBSITE_UNAVAILABLE_COPY = 'Website Unavailable';

export const NO_SEARCH_RESULTS_COPY = {
  title: 'No Results Found',
  line1: 'No competitions matched your search. Try different keywords.',
  line2: 'Check the spelling or try fewer words.',
} as const;

export const NO_DATA_COPY = {
  title: 'No Competitions Found',
  line1: 'No competitions are available right now.',
  line2: 'Check back later.',
} as const;

/** The app's `bjjEireCompetitionDataTestIds`: the featured section, its list and one card. */
export const FEATURED_TEST_IDS = {
  section: 'bjjeire-competitions-featured',
  list: 'bjjeire-competitions-featured-list',
  card: 'bjjeire-competitions-featured-card',
  cardImage: 'bjjeire-competition-card-image',
} as const;

export const FEATURED_COPY = {
  heading: 'BJJ Éire competitions',
  intro: 'Competitions run by BJJ Éire. Sign up online.',
} as const;

export const BJJEIRE_COMPETITION_COPY = {
  notFoundTitle: 'Competition not found',
  notFoundBackLink: 'See all competitions',
  feeNote: 'per division',
  timeZoneNote: 'Irish time',
  viewLinkPrefix: 'View competition: ',
  competitorsTitle: 'Competitors',
  windowSeparator: 'to',
  signUp: 'Sign up',
  resultsEmpty: 'No results yet. Results will appear here as divisions finish.',
} as const;

/** `9 November 2026, 16:37 to 16 December 2026, 16:37 (Irish time)`: the seed rolls the dates, so the shape is asserted. */
export const REGISTRATION_WINDOW_PATTERN =
  /^\d{1,2} \p{L}+ \d{4}, \d{2}:\d{2} to \d{1,2} \p{L}+ \d{4}, \d{2}:\d{2} \(Irish time\)$/u;

export const bjjEireCompetitionPath = (slug: string): string => `/competitions/${slug}`;

/** Where a BJJ Éire competition's sign-up control leads, relative to the site. */
export const bjjEireCompetitionSignUpPath = (slug: string): string => `${bjjEireCompetitionPath(slug)}/signup`;

export const BJJEIRE_COMPETITION_TEST_IDS = {
  root: 'bjjeire-competition-page',
  name: 'bjjeire-competition-page-name',
  date: 'bjjeire-competition-page-date',
  venue: 'bjjeire-competition-page-venue',
  fee: 'bjjeire-competition-page-fee',
  window: 'bjjeire-competition-page-registration-window',
  registrationStatus: 'bjjeire-competition-page-registration-status',
  registrationMessage: 'bjjeire-competition-page-registration-message',
  divisionGroup: 'bjjeire-competition-page-division-group',
  divisionRow: 'bjjeire-competition-page-division-row',
  leaderboard: 'bjjeire-competition-leaderboard',
  leaderboardPodium: 'bjjeire-competition-leaderboard-podium',
  leaderboardGold: 'bjjeire-competition-leaderboard-gold',
  leaderboardSilver: 'bjjeire-competition-leaderboard-silver',
  leaderboardBronze: 'bjjeire-competition-leaderboard-bronze',
  leaderboardEmpty: 'bjjeire-competition-leaderboard-empty',
  leaderboardNoPoints: 'bjjeire-competition-leaderboard-no-points',
  leaderboardAcademyRanking: 'bjjeire-competition-leaderboard-academy-ranking',
  leaderboardAffiliationRanking: 'bjjeire-competition-leaderboard-affiliation-ranking',
  leaderboardRankingRow: 'bjjeire-competition-leaderboard-ranking-row',
  leaderboardWinners: 'bjjeire-competition-leaderboard-winners',
  competitors: 'bjjeire-competition-competitors',
  competitorsDivision: 'bjjeire-competition-competitors-division',
  competitorsRow: 'bjjeire-competition-competitors-row',
  signUpLink: 'bjjeire-competition-sign-up-link',
} as const;

/**
 * The competitions list: `/api/v1/competition` with or without a query, never `/competition/<slug>`.
 * Spec 007 moved the featured call here. `COMPETITIONS_ROUTE` in the directory mocks matches the same
 * list URL; Playwright uses the route registered last.
 */
export const BJJEIRE_COMPETITIONS_API_ROUTE = /\/api\/v1\/competition(?:\?|$)/i;

/** The Events page's header, the app's default page: where a retired address lands. */
export const DEFAULT_PAGE_HEADER_TEST_ID = 'events-page-header';

/** The organiser's management screen (`/admin/competitions`), behind the organiser sign-in gate. */
export const BJJEIRE_COMPETITION_ADMIN_TEST_IDS = {
  signIn: 'bjjeire-competition-admin-sign-in',
  signInButton: 'bjjeire-competition-admin-sign-in-button',
  list: 'bjjeire-competition-admin-list',
  listItem: 'bjjeire-competition-admin-list-item',
} as const;

export const BJJEIRE_COMPETITION_ADMIN_COPY = {
  route: '/admin/competitions',
  signInHeading: 'Organiser sign-in',
  signInButton: 'Sign in',
} as const;

export const COMPETITOR_SIGN_IN_TEST_IDS = {
  root: 'competitor-sign-in',
  email: 'competitor-sign-in-email',
  button: 'competitor-sign-in-button',
} as const;

export const COMPETITOR_SIGN_IN_COPY = {
  heading: 'Sign in to your account',
  emailLabel: 'Email (local sign-in)',
} as const;

export const SIGN_UP_PAGE_TEST_IDS = {
  root: 'sign-up-page',
  heading: 'sign-up-page-heading',
  divisionOption: 'sign-up-page-division-option',
  fee: 'sign-up-page-fee',
  under18: 'sign-up-page-under-18',
  submit: 'sign-up-page-submit',
} as const;

export const SIGN_UP_PAGE_COPY = {
  headingPrefix: 'Sign up for',
  underEighteen: 'You must be 18 or over on the competition day to compete in this competition.',
} as const;

/** Where the signed-in competitor's own pages live (the account area), and the roots that show them mounted. */
/** What each competitor page shows once its own data has loaded (it shows a loading state or a bare shell first). */
export const COMPETITOR_PAGE_LOADED_TEST_IDS = {
  mySignUps: ['my-sign-ups-empty', 'my-sign-ups-table'],
  profile: ['competitor-history-empty', 'competitor-history-gold'],
} as const;

export const COMPETITOR_PAGES = {
  mySignUps: { path: '/account/signups', rootTestId: 'my-sign-ups-page' },
  profile: { path: '/account/profile', rootTestId: 'competitor-profile-page' },
} as const;
