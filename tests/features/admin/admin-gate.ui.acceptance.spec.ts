// spec: specs/features/admin.md
// seed: tests/agents/seed.spec.ts
import { test, adminTestConfig } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { squash } from '@squash/annotations';
import { ADMIN_ROUTES } from '@ui/pages/admin/admin.constants';

test.use(adminTestConfig);

// An account holder's session never opens the admin area. The `account` fixture creates and deletes the account; the
// `organiser` fixture is not requested, so no organiser session is seeded.
test.describe('Admin UI acceptance: the organiser gate', { tag: ['@admin', '@ui', '@desktop', '@squash'] }, () => {
  const givenCompetitionsOrMerchSwitchedOn = featureSwitchedOnGiven.any('BjjEireCompetitions', 'Merch');

  test(
    'account holder should see only the organiser sign-in when opening the admin area',
    {
      tag: ['@acceptance', '@local-sign-in', '@competitions-or-merch-on'],
      annotation: squash({
        weight: 'high',
        status: 'work in progress',
        nature: 'functional',
        type: 'regression',
      }),
    },
    async ({ adminPage, headerSection, account }) => {
      await test.step('Given the environment reports BJJ Éire competitions or merch on', () => {
        givenCompetitionsOrMerchSwitchedOn();
      });

      await test.step('And an account holder signed in with a fresh account', async () => {
        await adminPage.startSignedInAsAccount(account.session);
      });

      await test.step('When the account holder opens `/admin`', async () => {
        adminPage.recordAdminSummaryRequests();
        await adminPage.openAddress(ADMIN_ROUTES.overview);
        await adminPage.waitUntilAccountSessionKept();
      });

      await test.step('Then they see only the organiser sign-in', async () => {
        await adminPage.expectOnlySignInShown('Overview');
      });

      await test.step('And no count, tab or admin data is shown', async () => {
        await adminPage.expectNoAdminDataShown();
      });

      await test.step('And the navigation shows no Admin link', async () => {
        await headerSection.expectNoAdminLink();
      });

      await test.step('And no request to `/api/v1/order/admin` or `/api/v1/bjjeire-competition/admin` was made', async () => {
        await adminPage.expectNoAdminSummaryRequests();
      });
    },
  );

  test.describe('a visitor who is not signed in', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test(
      'visitor should see only the organiser sign-in when opening the admin area',
      {
        tag: ['@acceptance', '@competitions-or-merch-on'],
        annotation: squash({
          weight: 'high',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ adminPage }) => {
        await test.step('Given the environment reports BJJ Éire competitions or merch on', () => {
          givenCompetitionsOrMerchSwitchedOn();
        });

        await test.step('When a visitor who is not signed in opens `/admin`', async () => {
          await adminPage.openAddress(ADMIN_ROUTES.overview);
        });

        await test.step('Then they see only the organiser sign-in', async () => {
          await adminPage.expectOnlySignInShown('Overview');
        });

        await test.step('And no count or tab is shown', async () => {
          await adminPage.expectNoAdminDataShown();
        });
      },
    );
  });
});
