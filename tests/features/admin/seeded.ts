/**
 * The competition the admin area's open-for-sign-up list must show: seeded open by
 * `bjjeire-java/seeder/data-test/bjjeire-competitions/acceptance-open.json` (registration closes `now+30d`, so it is
 * open for about 30 days after a seed run). The admin slice keeps its own copy and never imports another slice.
 */
export const SEEDED_OPEN_COMPETITION = {
  slug: 'acceptance-open',
  name: 'Acceptance Open',
} as const;
