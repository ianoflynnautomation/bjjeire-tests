// spec: specs/features/admin.md
// seed: tests/agents/seed.spec.ts
import { test, expect, adminTestConfig } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { gotoAppShell } from '@ui/support';
import { squash } from '@squash/annotations';
import { ADMIN_COUNTS, ADMIN_ROUTES, type AdminCountKey } from '@ui/pages/admin/admin.constants';
import { SEEDED_OPEN_COMPETITION } from './seeded';
import type { AdminListTotals } from '@api/features/admin/admin-totals.service';

test.use(adminTestConfig);

// The admin area has no seed of its own: it reads the competition and shop seed. Its tabs' own
// screens stay owned by the competitions and stores slices. A block that starts signed out signs in through the
// gate's own button (the stack's local organiser sign-in) rather than the `organiser` fixture, which seeds the
// session before the first page.
test.describe('Admin UI acceptance', { tag: ['@admin', '@ui', '@desktop', '@squash'] }, () => {
  test.describe('with competitions or merch on', () => {
    // The admin area exists while either flag is on: `.any` passes when the environment reports one of them on, and
    // `@competitions-or-merch-on` excludes the test only where both environment flags are off.
    const givenCompetitionsOrMerchSwitchedOn = featureSwitchedOnGiven.any('BjjEireCompetitions', 'Merch');

    test(
      'organiser should see the Admin link in the header once signed in',
      {
        tag: ['@acceptance', '@local-sign-in', '@competitions-or-merch-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ page, adminPage, headerSection }) => {
        let adminLinkBeforeSignIn = true;

        await test.step('Given the environment reports BJJ Éire competitions or merch on', () => {
          givenCompetitionsOrMerchSwitchedOn();
        });

        await test.step('And a visitor opens the home page', async () => {
          await gotoAppShell(page, '/');
          adminLinkBeforeSignIn = await headerSection.hasAdminLink();
        });

        await test.step('When the visitor signs in as the organiser at `/admin`', async () => {
          await adminPage.openAddress(ADMIN_ROUTES.overview);
          await adminPage.signInAsOrganiser();
        });

        await test.step('And returns to the home page', async () => {
          await gotoAppShell(page, '/');
        });

        await test.step('Then before signing in the navigation had no Admin link', () => {
          expect(adminLinkBeforeSignIn).toBe(false);
        });

        await test.step('And after signing in the navigation shows an Admin link to `/admin`', async () => {
          await headerSection.expectAdminLink();
        });
      },
    );
  });

  test.describe('with competitions and merch on', () => {
    // Needs both parts on: the overview shows competition and shop counts only while their flag is on.
    const givenCompetitionsAndMerchSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions', 'Merch');

    test(
      'organiser should see what needs doing, each count linking to the list it counts',
      {
        tag: ['@acceptance', '@local-sign-in', '@bjjeire-competitions-on', '@merch-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ adminPage, organiser: _organiser, readAdminTotals }) => {
        let counts: Awaited<ReturnType<typeof adminPage.readCounts>> | undefined;
        let totals: AdminListTotals | undefined;

        await test.step('Given the environment reports BJJ Éire competitions and merch on', () => {
          givenCompetitionsAndMerchSwitchedOn();
        });

        await test.step('And the organiser is signed in with the local organiser sign-in', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('When the organiser opens `/admin`', async () => {
          await adminPage.navigate();
          await adminPage.verifyIsLoaded();
          // The totals are read the moment every figure shows: no earlier, no loop, no retry.
          await adminPage.waitUntilCountsShown();
          counts = await adminPage.readCounts();
          totals = await readAdminTotals();
        });

        await test.step('Then the admin area shows the tabs Overview, Competitions and Shop', async () => {
          await adminPage.expectTabs();
        });

        await test.step('And it shows a count for orders paid but not yet dispatched, refunds pending or failed, competitions open for sign-up, and sign-ups awaiting payment', async () => {
          await adminPage.expectCountsShown();
        });

        await test.step("And each count equals the total of the organiser's list it links to", () => {
          const keys = Object.keys(ADMIN_COUNTS) as AdminCountKey[];
          const shown = Object.fromEntries(keys.map(key => [key, counts?.[key]]));
          const expected = Object.fromEntries(
            keys.map(key => [key, { value: totals?.[key], href: ADMIN_COUNTS[key].href }]),
          );
          expect(shown).toEqual(expected);
        });

        await test.step('And the competitions open for sign-up count is at least one, because `acceptance-open` is seeded open', () => {
          expect(counts?.openForSignUp.value).toBeGreaterThanOrEqual(1);
        });
      },
    );
  });

  test.describe('with competitions on', () => {
    const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

    test(
      'organiser should land on competitions open for sign-up when following that count',
      {
        tag: ['@acceptance', '@local-sign-in', '@bjjeire-competitions-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ adminPage, organiser: _organiser }) => {
        await test.step('Given the environment reports BJJ Éire competitions on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('And the organiser is signed in with the local organiser sign-in', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('When the organiser opens `/admin`', async () => {
          await adminPage.navigate();
          await adminPage.verifyIsLoaded();
          await adminPage.waitUntilCountsShown();
        });

        await test.step('And follows the count of competitions open for sign-up', async () => {
          await adminPage.followOpenForSignUpCount();
        });

        await test.step('Then the Competitions tab is open and says it shows competitions open for sign-up', async () => {
          await adminPage.expectOpenForSignUpListShown();
        });

        await test.step('And `acceptance-open` is listed', async () => {
          await adminPage.expectCompetitionListed(SEEDED_OPEN_COMPETITION.name);
        });

        await test.step('And no listed competition is a draft', async () => {
          await adminPage.expectNoDraftListed();
        });
      },
    );
  });
});
