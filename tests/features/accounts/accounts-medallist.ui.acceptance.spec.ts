// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import { SEEDED_ACCOUNT_MEDALLIST, SEEDED_ACCOUNT_MEDALLIST_SHOWN, SEEDED_MEDALLIST_HISTORY } from './seeded';
import { squash } from '@squash/annotations';

test.use(accountsTestConfig);

// What Details shows for the seeded medallist, who has complete competitor details and results. Read-only: these
// tests take `medallistSession`, never press save and never delete, so the seeded account stays as it was.
test.describe('Accounts Medallist UI acceptance', { tag: ['@accounts', '@ui', '@desktop', '@squash'] }, () => {
  test(
    'account holder should see their saved competitor details and no incomplete notice on Details',
    {
      tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ medallistSession, accountsPage, accountSignInPage, accountDetailsPage }) => {
      const { firstName, lastName, competitorDetails } = SEEDED_ACCOUNT_MEDALLIST;
      if (!competitorDetails || !firstName || !lastName) {
        throw new Error('SEEDED_ACCOUNT_MEDALLIST must have names and competitor details');
      }

      await test.step('Given an account holder signed in as `medallist@acceptance.bjjeire.test`', async () => {
        await accountSignInPage.startSignedIn(medallistSession);
      });

      await test.step('When the account holder opens Details in their account', async () => {
        await accountsPage.navigate();
        await accountDetailsPage.waitUntilDetailsShown();
      });

      await test.step('Then the account shows the name Aoife Ní Bhriain', async () => {
        await accountDetailsPage.expectSavedWithName(firstName, lastName);
      });

      await test.step('And it shows the competitor details Ireland, 21 August 1994, Female, Blue belt, Liffey BJJ and Atlantic Alliance', async () => {
        await accountDetailsPage.expectCompetitorDetails(SEEDED_ACCOUNT_MEDALLIST_SHOWN, competitorDetails);
      });

      await test.step('And it does not say the competitor details are incomplete', async () => {
        await accountDetailsPage.expectNoIncompleteNotice();
      });
    },
  );

  test(
    'account holder should see their medals once results are recorded',
    {
      tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ medallistSession, accountsPage, accountSignInPage, accountDetailsPage }) => {
      await test.step('Given an account holder signed in as `medallist@acceptance.bjjeire.test`', async () => {
        await accountSignInPage.startSignedIn(medallistSession);
      });

      await test.step('When the account holder opens Details in their account', async () => {
        await accountsPage.navigate();
        await accountDetailsPage.waitUntilDetailsShown();
      });

      await test.step('Then the medal totals show one gold, one silver and no bronze', async () => {
        await accountDetailsPage.expectMedals(SEEDED_MEDALLIST_HISTORY.totals);
      });

      await test.step('And the competitions entered list Acceptance Finished with its gold and silver', async () => {
        const { name, ...counts } = SEEDED_MEDALLIST_HISTORY.competition;
        await accountDetailsPage.expectCompetitionEntered(name, counts);
      });
    },
  );
});
