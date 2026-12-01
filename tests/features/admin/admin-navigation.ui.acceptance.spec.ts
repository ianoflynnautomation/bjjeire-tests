// spec: specs/features/admin.md
// seed: tests/agents/seed.spec.ts
import { test, adminTestConfig, tabOfPartThatIsOn } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { squash } from '@squash/annotations';
import { ADMIN_ROUTES } from '@ui/pages/admin/admin.constants';
import type { AdminTabName } from '@ui/pages/admin/admin.page';

test.use(adminTestConfig);

// Moving between the admin area's screens on one sign-in. Split from `admin.ui.acceptance.spec.ts` to keep each file's
// describe within the lint line limit. The `organiser` fixture seeds the local organiser session before the first page,
// so no step signs in; every screen is anchored on its own content before the sign-in gate is checked.
test.describe('Admin UI acceptance: moving between screens', { tag: ['@admin', '@ui', '@desktop', '@squash'] }, () => {
  test.describe('with merch on: the Shop tab', () => {
    const givenMerchSwitchedOn = featureSwitchedOnGiven('Merch');

    test(
      'organiser should open the Shop tab from the overview without signing in again',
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

        await test.step('When the organiser opens `/admin`', async () => {
          await adminPage.navigate();
        });

        await test.step('And opens the Shop tab', async () => {
          await adminPage.openTab('Shop');
        });

        await test.step('Then the Shop screen is open', async () => {
          await adminPage.expectScreenOpen('Shop');
        });

        await test.step('And the Shop tab is marked as the open tab', async () => {
          await adminPage.expectTabMarked('Shop');
        });

        await test.step('And the organiser sign-in is not shown', async () => {
          await adminPage.expectSignInNotShown('Shop');
        });
      },
    );
  });

  test.describe('with competitions on: the Competitions tab', () => {
    const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

    test(
      'organiser should open the Competitions tab from the overview without signing in again',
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
        });

        await test.step('And opens the Competitions tab', async () => {
          await adminPage.openTab('Competitions');
        });

        await test.step('Then the Competitions screen is open', async () => {
          await adminPage.expectScreenOpen('Competitions');
        });

        await test.step('And the Competitions tab is marked as the open tab', async () => {
          await adminPage.expectTabMarked('Competitions');
        });

        await test.step('And the organiser sign-in is not shown', async () => {
          await adminPage.expectSignInNotShown('Competitions');
        });
      },
    );
  });

  test.describe('with competitions or merch on: returning to the overview', () => {
    // The admin area exists while either flag is on; `@competitions-or-merch-on` excludes the test only where both are off.
    const givenCompetitionsOrMerchSwitchedOn = featureSwitchedOnGiven.any('BjjEireCompetitions', 'Merch');

    test(
      'organiser should return to the overview from a tab without signing in again',
      {
        tag: ['@acceptance', '@local-sign-in', '@competitions-or-merch-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ adminPage, organiser: _organiser }) => {
        let tab: AdminTabName = 'Shop';

        await test.step('Given the environment reports BJJ Éire competitions or merch on', () => {
          // The part to open is the one the environment reports on, chosen here so no step has to decide.
          tab = tabOfPartThatIsOn(givenCompetitionsOrMerchSwitchedOn());
        });

        await test.step('And the organiser is signed in with the local organiser sign-in', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('When the organiser opens a tab of a part that is on', async () => {
          await adminPage.navigate();
          await adminPage.openTabAndWait(tab);
        });

        await test.step('And opens the Overview tab', async () => {
          await adminPage.openTab('Overview');
        });

        await test.step('Then the Overview screen is open', async () => {
          await adminPage.expectScreenOpen('Overview');
        });

        await test.step('And the Overview tab is marked as the open tab', async () => {
          await adminPage.expectTabMarked('Overview');
        });

        await test.step('And the organiser sign-in is not shown', async () => {
          await adminPage.expectSignInNotShown('Overview');
        });
      },
    );
  });

  test.describe('with merch on: a tab by its address', () => {
    const givenMerchSwitchedOn = featureSwitchedOnGiven('Merch');

    test(
      'organiser should stay signed in when opening a tab by its address and reloading',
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

        await test.step('When the organiser opens `/admin/shop` by its address', async () => {
          await adminPage.openAddress(ADMIN_ROUTES.shop);
        });

        await test.step('And reloads the page', async () => {
          await adminPage.reload();
        });

        await test.step('Then the Shop screen is open inside the admin area', async () => {
          await adminPage.expectScreenInsideAdminArea('Shop');
        });

        await test.step('And the Shop tab is marked as the open tab', async () => {
          await adminPage.expectTabMarked('Shop');
        });

        await test.step('And the organiser sign-in is not shown', async () => {
          await adminPage.expectSignInNotShown('Shop');
        });
      },
    );
  });
});
