/**
 * The seeded upcoming BJJ Éire competitions the platform journeys read, earliest day first then name, written out
 * from the bjjeire-java seeder (`seeder/data-test/bjjeire-competitions/`). The platform slice keeps its own copy: a
 * feature never imports another feature.
 */
export const SEEDED_UPCOMING_BJJEIRE_COMPETITION_NAMES = [
  'Acceptance Open',
  'Acceptance Opens Later',
  'Acceptance Closed',
] as const;

/** The seeded competition with registration open, and the one division a white-belt adult man is offered on it. */
export const SEEDED_OPEN_COMPETITION = { slug: 'acceptance-open', name: 'Acceptance Open' } as const;
export const SEEDED_OPEN_WHITE_BELT_MALE_DIVISIONS = ['Gi · Male · Adult · White · -76 kg'] as const;

/** The seeded published products on Shop (the hidden archived rashguard and the draft are not listed), written out from the seeder. Order is not asserted. */
export const SEEDED_PUBLISHED_PRODUCT_NAMES = [
  'Harp Rashguard',
  'Competition Shorts',
  'Grappling Shorts',
  'Founders T-Shirt',
  'Logo T-Shirt',
] as const;

/**
 * A seeded academy name another competitor used on a confirmed sign-up (`bjjeire-competition-registrations/acceptance-finished.json`,
 * CONFIRMED status), and the first letters that match only it among the academies on `acceptance-finished`'s confirmed sign-ups.
 */
export const SEEDED_ACADEMY_SUGGESTION = { letters: 'Corr', name: 'Corrib Grappling' } as const;
