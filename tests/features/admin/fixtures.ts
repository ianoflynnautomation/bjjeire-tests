import { readAdminListTotals, type AdminListTotals } from '@api/features/admin/admin-totals.service';
import { newLocalApiContext } from '@api/support';
import { AdminPage } from '@ui/pages/admin/admin.page';
import { test as core } from '@ui/fixtures';
import { ALL_FEATURES_ENABLED } from '@ui/fixtures/feature-flags.fixture';
import { pageFixture } from '@ui/fixtures/page-fixture';

export type AdminUiFixtures = {
  adminPage: AdminPage;
  /** Reads the totals of the organiser's four admin lists with the `organiser` fixture's token. */
  readAdminTotals: () => Promise<AdminListTotals>;
};

export const test = core.extend<AdminUiFixtures>({
  adminPage: pageFixture(AdminPage),
  readAdminTotals: async ({ playwright, organiser }, use) => {
    const context = await newLocalApiContext(playwright);
    try {
      await use(() => readAdminListTotals(context, organiser.authHeaders));
    } finally {
      await context.dispose();
    }
  },
});

/**
 * Option values every admin spec runs with — each of them calls `test.use(adminTestConfig)`. The admin area exists
 * while `BjjEireCompetitions` or `Merch` is on, so both are pinned on in the browser: the header's Admin link and
 * every admin screen never depend on the environment's flag fetch.
 */
export const adminTestConfig: Parameters<typeof test.use>[0] = {
  featureFlagOverrides: { ...ALL_FEATURES_ENABLED, BjjEireCompetitions: true, Merch: true },
};

/** The tab of a part that is on, for the flags an environment reports on: Shop while merch is on, else Competitions. */
export function tabOfPartThatIsOn(flagsOn: readonly string[]): 'Shop' | 'Competitions' {
  return flagsOn.includes('Merch') ? 'Shop' : 'Competitions';
}

export { expect } from '@ui/fixtures';
