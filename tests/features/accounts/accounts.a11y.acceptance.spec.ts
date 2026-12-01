// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import { SEEDED_ORDER_SHOPPER } from './seeded';
import { featureSwitchedOnGiven } from '@api/support';
import { expectNoWcagViolations } from '@ui/support';
import { squash } from '@squash/annotations';

test.use(accountsTestConfig);

test.describe('Accounts accessibility acceptance', { tag: ['@accounts', '@a11y', '@desktop', '@squash'] }, () => {
  const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

  test.describe('with an account holder who has competitor details', () => {
    test.use({ accountProfile: { gender: 'MALE', belt: 'BLUE', dateOfBirth: '1990-05-15' } });

    test(
      'account holder should find no accessibility violations on their details',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'non functional',
          type: 'regression',
        }),
      },
      async ({ page, account, accountsPage, accountSignInPage, accountDetailsPage }) => {
        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('And an account holder signed in with a fresh account that has competitor details', async () => {
          await accountSignInPage.startSignedIn(account.session);
        });

        await test.step('When the account holder opens Details in their account', async () => {
          await accountsPage.navigate();
          // The saved details and the medals are on screen, so the scan sees the loaded form, not the loading state.
          await accountDetailsPage.waitUntilDetailsShown();
          await accountDetailsPage.waitUntilMedalsLoaded();
        });

        await test.step("Then the account's Details has no accessibility violations", async () => {
          await expectNoWcagViolations(page);
        });
      },
    );
  });
});

test.describe(
  'Accounts Orders accessibility acceptance',
  { tag: ['@accounts', '@a11y', '@desktop', '@squash'] },
  () => {
    const givenMerchSwitchedOn = featureSwitchedOnGiven('Merch');

    test(
      'account holder should find no accessibility violations on the orders list when opening Orders',
      {
        tag: ['@acceptance', '@merch-on', '@local-sign-in'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'non functional',
          type: 'regression',
        }),
      },
      async ({ page, shopperSession, accountSignInPage, accountOrdersPage }) => {
        await test.step('Given an account holder signed in as `shopper@acceptance.bjjeire.test`', async () => {
          givenMerchSwitchedOn();
          await accountSignInPage.startSignedIn(shopperSession);
        });

        await test.step('When the account holder opens Orders in their account', async () => {
          await accountOrdersPage.goTo();
          // The seeded order's card is listed, so the scan sees the loaded list, not the loading state.
          await accountOrdersPage.waitUntilListed(SEEDED_ORDER_SHOPPER.number);
        });

        await test.step('Then the orders list shows no accessibility violations', async () => {
          await expectNoWcagViolations(page);
        });
      },
    );

    test(
      "account holder should find no accessibility violations on the seeded order's page",
      {
        tag: ['@acceptance', '@merch-on', '@local-sign-in'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'non functional',
          type: 'regression',
        }),
      },
      async ({ page, shopperSession, accountSignInPage, accountOrderPage }) => {
        await test.step('Given an account holder signed in as `shopper@acceptance.bjjeire.test`', async () => {
          givenMerchSwitchedOn();
          await accountSignInPage.startSignedIn(shopperSession);
        });

        await test.step('When the account holder opens the page of order `BJE-20260121-ACCNT1`', async () => {
          await accountOrderPage.goTo(SEEDED_ORDER_SHOPPER.id);
          // The items and the delivery address are on screen, so the scan sees the loaded order, not the loading state.
          await accountOrderPage.waitUntilLoaded();
        });

        await test.step('Then the order page shows no accessibility violations', async () => {
          await expectNoWcagViolations(page);
        });
      },
    );
  },
);
