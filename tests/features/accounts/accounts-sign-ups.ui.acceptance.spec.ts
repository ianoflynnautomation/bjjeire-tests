// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import { FIRST_SIGN_UP_DETAILS, SEEDED_OPEN_COMPETITION, SEEDED_OPEN_COMPETITION_ELIGIBLE_DIVISIONS } from './seeded';
import { featureSwitchedOnGiven } from '@api/support';
import { squash } from '@squash/annotations';

test.use(accountsTestConfig);

// Sign-ups: the list in the account and the first sign-up step. Every test starts from `namedAccount` (a fresh account
// with a name and no competitor details), and none submits a sign-up: it would take a seeded place for good and block
// deleting the account. The shared `account` fixture aborts a sign-up POST and fails the test if the page sent one.
test.describe('Accounts Sign-ups UI acceptance', { tag: ['@accounts', '@ui', '@desktop', '@squash'] }, () => {
  const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

  test(
    'account holder should see no sign-ups before signing up for a competition',
    {
      tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ namedAccount, accountsPage, accountSignInPage, accountSignUpsPage }) => {
      await test.step('Given BJJ Éire competitions are switched on', () => {
        givenCompetitionsSwitchedOn();
      });

      await test.step('And an account holder signed in with a fresh account that has a name', async () => {
        await accountSignInPage.startSignedIn(namedAccount.session);
        await accountsPage.navigate();
      });

      await test.step('When the account holder opens Sign-ups in their account', async () => {
        await accountSignUpsPage.openFromTab();
      });

      await test.step('Then the sign-ups page says the account holder has not signed up for a competition yet', async () => {
        await accountSignUpsPage.expectEmptyMessage();
      });

      await test.step('And no sign-up is listed', async () => {
        await accountSignUpsPage.expectNoSignUpsListed();
      });
    },
  );

  test(
    'account holder should be asked for competitor details before choosing a division at their first sign-up',
    {
      tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ namedAccount, accountSignInPage, accountSignUpStepPage }) => {
      await test.step('Given an account holder signed in with a fresh account that has a name and no competitor details', async () => {
        givenCompetitionsSwitchedOn();
        await accountSignInPage.startSignedIn(namedAccount.session);
      });

      // Read straight after the page opens, before anything is typed.
      await test.step('When the account holder opens the sign-up for `acceptance-open`', async () => {
        await accountSignUpStepPage.goTo(SEEDED_OPEN_COMPETITION.slug);
      });

      await test.step('Then the sign-up asks for their competitor details', async () => {
        await accountSignUpStepPage.expectAsksForCompetitorDetails();
      });

      await test.step('And no division is offered', async () => {
        await accountSignUpStepPage.expectNoDivisionOffered();
      });
    },
  );

  test(
    'account holder should be offered the divisions they may enter once they give their competitor details at their first sign-up',
    {
      tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ namedAccount, accountSignInPage, accountSignUpStepPage }) => {
      await test.step('Given an account holder signed in with a fresh account that has a name and no competitor details', async () => {
        givenCompetitionsSwitchedOn();
        await accountSignInPage.startSignedIn(namedAccount.session);
      });

      await test.step('When the account holder opens the sign-up for `acceptance-open`', async () => {
        await accountSignUpStepPage.goTo(SEEDED_OPEN_COMPETITION.slug);
      });

      // The step is saved, never the sign-up: a sign-up takes a seeded place for good.
      await test.step('And the account holder gives their competitor details', async () => {
        await accountSignUpStepPage.giveDetails(FIRST_SIGN_UP_DETAILS);
      });

      await test.step('Then the divisions offered are exactly Gi, Male, Adult, Blue, -82.3 kg', async () => {
        await accountSignUpStepPage.expectDivisionsOffered(SEEDED_OPEN_COMPETITION_ELIGIBLE_DIVISIONS);
      });

      await test.step('And the sign-up no longer asks for competitor details', async () => {
        await accountSignUpStepPage.expectNoCompetitorDetailsAsked();
      });

      await test.step('And the account holder is still on the sign-up page for `acceptance-open`', async () => {
        await accountSignUpStepPage.expectStillOnSignUp(SEEDED_OPEN_COMPETITION.slug);
      });
    },
  );
});
