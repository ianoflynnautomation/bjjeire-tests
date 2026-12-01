// spec: specs/features/admin.md
// seed: tests/agents/seed.spec.ts
import { test, adminTestConfig } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { squash } from '@squash/annotations';
import { ADMIN_ROUTES } from '@ui/pages/admin/admin.constants';

test.use(adminTestConfig);

// Signing out of the admin area, then visiting an address in the same page. The session lives in that page's
// `sessionStorage`, so only the same page proves the sign-out: a fresh page would show the gate anyway. The `organiser`
// fixture seeds the local organiser session before the first page, so no step signs in.
test.describe('Admin UI acceptance: signing out', { tag: ['@admin', '@ui', '@desktop', '@squash'] }, () => {
  test.describe('with competitions or merch on: the overview', () => {
    // The admin area exists while either flag is on; `@competitions-or-merch-on` excludes the test only where both are off.
    const givenCompetitionsOrMerchSwitchedOn = featureSwitchedOnGiven.any('BjjEireCompetitions', 'Merch');

    test(
      'organiser should be asked to sign in again on the overview after signing out',
      {
        tag: ['@acceptance', '@local-sign-in', '@competitions-or-merch-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ adminPage, headerSection, organiser: _organiser }) => {
        await test.step('Given the environment reports BJJ Éire competitions or merch on', () => {
          givenCompetitionsOrMerchSwitchedOn();
        });

        await test.step('And the organiser is signed in with the local organiser sign-in', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('And the organiser signs out from the admin area', async () => {
          await adminPage.navigate();
          await adminPage.signOut();
        });

        await test.step('When the organiser opens `/admin`', async () => {
          await adminPage.openAddress(ADMIN_ROUTES.overview);
        });

        await test.step('Then only the organiser sign-in is shown, with no overview content', async () => {
          await adminPage.expectOnlySignInShown('Overview');
        });

        await test.step('And the navigation no longer shows the Admin link', async () => {
          await headerSection.expectNoAdminLink();
        });
      },
    );
  });

  test.describe('with merch on: the Shop tab', () => {
    const givenMerchSwitchedOn = featureSwitchedOnGiven('Merch');

    test(
      'organiser should be asked to sign in again on the Shop tab after signing out',
      {
        tag: ['@acceptance', '@local-sign-in', '@merch-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ adminPage, organiser: _organiser }) => {
        await test.step('Given the environment reports merch on', () => {
          givenMerchSwitchedOn();
        });

        await test.step('And the organiser is signed in with the local organiser sign-in', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('And the organiser signs out from the admin area', async () => {
          await adminPage.navigate();
          await adminPage.signOut();
        });

        await test.step('When the organiser opens `/admin/shop`', async () => {
          await adminPage.openAddress(ADMIN_ROUTES.shop);
        });

        await test.step('Then only the organiser sign-in is shown, with no shop content', async () => {
          await adminPage.expectOnlySignInShown('Shop');
        });
      },
    );
  });

  test.describe('with competitions on: the Competitions tab', () => {
    const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

    test(
      'organiser should be asked to sign in again on the Competitions tab after signing out',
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

        await test.step('And the organiser signs out from the admin area', async () => {
          await adminPage.navigate();
          await adminPage.signOut();
        });

        await test.step('When the organiser opens `/admin/competitions`', async () => {
          await adminPage.openAddress(ADMIN_ROUTES.competitions);
        });

        await test.step('Then only the organiser sign-in is shown, with no competitions content', async () => {
          await adminPage.expectOnlySignInShown('Competitions');
        });
      },
    );
  });
});
