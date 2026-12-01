// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { ALL_FEATURES_ENABLED } from '@ui/fixtures/feature-flags.fixture';
import { squash } from '@squash/annotations';

test.use(accountsTestConfig);

// Entry, sign-in and sections; Details is in `accounts-details.ui.acceptance.spec.ts` and Sign-ups in
// `accounts-sign-ups.ui.acceptance.spec.ts`. A test that signs in takes the `account` fixture (`@ui/fixtures`): a fresh
// `pw-<token>@example.test` account, deleted afterwards. Each flag Given reads the environment's flags in the `beforeAll`
// of the describe of the tests that need them, so the merch-only entry test below reads none and runs on any stack.
test.describe('Accounts UI acceptance', { tag: ['@accounts', '@ui', '@desktop', '@squash'] }, () => {
  test.describe('with only merch switched on in the browser', () => {
    // Pinned in the browser, so this runs on any environment: the entry and the signed-out account page read the
    // browser's flags and call no account route (confirmed when generated, see the spec's Findings).
    test.use({ featureFlagOverrides: { ...ALL_FEATURES_ENABLED, Merch: true, BjjEireCompetitions: false } });

    test(
      'visitor should see one account entry when only merch is switched on',
      {
        tag: '@acceptance',
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ accountsPage, accountSignInPage, headerSection }) => {
        await test.step('Given merch is switched on and BJJ Éire competitions are switched off', () => {
          // Pinned in the browser by `featureFlagOverrides` above.
        });

        await test.step('When a visitor opens the home page', async () => {
          await accountsPage.startOnHome();
        });

        await test.step('And the visitor chooses the account entry', async () => {
          await headerSection.openAccount();
        });

        await test.step('Then the navigation shows exactly one account entry', async () => {
          await headerSection.expectOneAccountEntry();
        });

        await test.step('And the page shows the sign-in to the account', async () => {
          await accountSignInPage.expectAskedToSignIn();
        });
      },
    );
  });

  test.describe('with a signed-out visitor', () => {
    const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

    // True by construction: no stored sign-in, so the browser holds no account whatever the environment.
    test.use({ storageState: { cookies: [], origins: [] } });

    test(
      'visitor should be offered to sign in or create an account when opening their account',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ accountsPage, accountSignInPage, headerSection }) => {
        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('When a visitor opens their account from the navigation', async () => {
          await accountsPage.startOnCompetitions();
          await headerSection.openAccount();
        });

        await test.step('Then the visitor is asked to sign in to their account', async () => {
          await accountSignInPage.expectAskedToSignIn();
        });

        await test.step('And the visitor is offered to sign in or create an account', async () => {
          await accountSignInPage.expectOfferedSignInOrRegistration();
        });

        await test.step('And no account details are shown', async () => {
          await accountsPage.expectNoAccountDetailsShown();
        });
      },
    );
  });
});

test.describe('Accounts sections UI acceptance', { tag: ['@accounts', '@ui', '@desktop', '@squash'] }, () => {
  const givenCompetitionsAndMerchSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions', 'Merch');

  test(
    'account holder should see Details, Sign-ups and Orders when both features are on',
    {
      tag: ['@acceptance', '@bjjeire-competitions-on', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ namedAccount, accountsPage, accountSignInPage, accountDetailsPage }) => {
      await test.step('Given an account holder signed in with a fresh account', async () => {
        await accountSignInPage.startSignedIn(namedAccount.session);
      });

      await test.step('And the environment reports BJJ Éire competitions and merch on', () => {
        givenCompetitionsAndMerchSwitchedOn();
      });

      await test.step('When the account holder opens their account', async () => {
        await accountsPage.navigate();
        // The Details content is on screen, so the check that no text says "competitor account" reads a loaded page.
        await accountDetailsPage.waitUntilDetailsShown();
      });

      await test.step('Then the account shows the sections Details, Sign-ups and Orders', async () => {
        await accountsPage.expectSections(['Details', 'Sign-ups', 'Orders']);
      });

      await test.step('And no visible text calls it a competitor account', async () => {
        await accountsPage.expectNoCompetitorWording();
      });
    },
  );
});
