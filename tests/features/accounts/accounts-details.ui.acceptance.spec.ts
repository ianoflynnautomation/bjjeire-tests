// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import { waitUntilApiAcceptsSignIn } from './sign-in-again';
import { SEEDED_DIRECTORY_GYM_NAME, SEEDED_DIRECTORY_GYM_PARTIAL_NAME } from './seeded';
import { featureSwitchedOnGiven } from '@api/support';
import { squash } from '@squash/annotations';

test.use(accountsTestConfig);

/** Competitor details the test's account starts with, saved through the API (male, blue belt, born 1990-05-15). */
const ACCOUNT_WITH_DETAILS = { gender: 'MALE', belt: 'BLUE', dateOfBirth: '1990-05-15' } as const;

/** Academy the account that is deleted and created again held: its text must not come back. */
const DELETED_ACADEMY = 'Deleted Academy BJJ';

// Create, edit, delete and the empty medals. Entry and sign-in are in `accounts.ui.acceptance.spec.ts`, sign-ups in
// `accounts-sign-ups.ui.acceptance.spec.ts`. A test that signs in takes the `account` fixture (`@ui/fixtures`): a fresh
// `pw-<token>@example.test` account, deleted afterwards.
test.describe('Accounts Details UI acceptance', { tag: ['@accounts', '@ui', '@desktop', '@squash'] }, () => {
  const givenCompetitionsSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

  test.describe('with a signed-in visitor who has no account yet', () => {
    test(
      'visitor should be asked only for a name when creating an account',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
        annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ account, accountsPage, accountSignInPage, accountDetailsPage }) => {
        await test.step('Given a visitor signed in with a fresh email and no account yet', async () => {
          givenCompetitionsSwitchedOn();
          await accountSignInPage.startSignedIn(account.session);
        });

        // The form is read, never submitted: nothing is saved here.
        await test.step('When the visitor opens their account to create it', async () => {
          await accountsPage.navigate();
          await accountDetailsPage.waitUntilCreateFormShown();
        });

        await test.step('Then the create form asks for a first name and a last name', async () => {
          await accountDetailsPage.expectAsksForNames();
        });

        await test.step('And the create form does not ask for a date of birth, belt, gender or nationality', async () => {
          await accountDetailsPage.expectNoDateBeltGenderOrNationalityAsked();
        });
      },
    );

    test(
      'visitor should have their account saved with their name and be told competitor details come later when creating it',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
        annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ account, accountsPage, accountSignInPage, accountDetailsPage }) => {
        const firstName = 'Fresh';
        const lastName = account.displayName;

        await test.step('Given a visitor signed in with a fresh email and no account yet', async () => {
          // The second result needs BJJ Éire competitions on, which the environment must report.
          givenCompetitionsSwitchedOn();
          await accountSignInPage.startSignedIn(account.session);
        });

        await test.step('When the visitor creates their account with a first and last name', async () => {
          await accountsPage.navigate();
          await accountDetailsPage.waitUntilCreateFormShown();
          await accountDetailsPage.createAccount(firstName, lastName);
        });

        // A reload fills the form from the API again, so the results read the saved account and not the form's state.
        await test.step('And the visitor reloads their account', async () => {
          await accountDetailsPage.reload();
        });

        await test.step('Then the account is saved with that name', async () => {
          await accountDetailsPage.expectSavedWithName(firstName, lastName);
        });

        await test.step('And the account says the competitor details will be asked for at the first competition sign-up', async () => {
          await accountDetailsPage.expectCompetitorDetailsLaterNotice();
        });
      },
    );
  });

  test.describe('with a signed-in account holder who has competitor details', () => {
    test.use({ accountProfile: ACCOUNT_WITH_DETAILS });

    test(
      'account holder should see the details they changed, with an academy typed by hand, after signing back in',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
        annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ account, accountsPage, accountSignInPage, accountDetailsPage }) => {
        const changedBelt = 'Purple';
        const academy = `${account.displayName} Academy`;

        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('And an account holder signed in with a fresh account that has competitor details', async () => {
          await accountSignInPage.startSignedIn(account.session);
          await accountsPage.navigate();
          await accountDetailsPage.waitUntilDetailsShown();
        });

        await test.step('When the account holder changes their belt and says their academy is not listed and types its name', async () => {
          await accountDetailsPage.chooseBelt(changedBelt);
          await accountDetailsPage.typeAcademy(academy);
        });

        await test.step('And the account holder saves their details', async () => {
          await accountDetailsPage.save();
        });

        await test.step('And the account holder signs out and signs back in with the same email', async () => {
          await accountDetailsPage.signOut();
          await accountSignInPage.waitUntilAskedToSignIn();
          await accountSignInPage.signInWithEmail(account.email);
          await accountDetailsPage.waitUntilDetailsShown();
        });

        await test.step('Then the details show the changed belt', async () => {
          await accountDetailsPage.expectBelt(changedBelt);
        });

        await test.step('And the details show the academy that was typed', async () => {
          await accountDetailsPage.expectTypedAcademy(academy);
        });

        await test.step('And the details show the email they signed in with', async () => {
          await accountDetailsPage.expectEmail(account.email);
        });
      },
    );

    test(
      'account holder should be saved with a gym from the directory as their academy',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ account, accountsPage, accountSignInPage, accountDetailsPage }) => {
        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('And an account holder signed in with a fresh account that has competitor details and no academy', async () => {
          await accountSignInPage.startSignedIn(account.session);
          await accountsPage.navigate();
          await accountDetailsPage.waitUntilDetailsShown();
        });

        await test.step('When the account holder says their academy is in the gym directory', async () => {
          await accountDetailsPage.chooseAcademyDirectory();
        });

        await test.step("And the account holder searches for part of a seeded gym's name and picks it", async () => {
          await accountDetailsPage.searchAndPickGym(SEEDED_DIRECTORY_GYM_PARTIAL_NAME, SEEDED_DIRECTORY_GYM_NAME);
        });

        await test.step('And the account holder saves their details', async () => {
          await accountDetailsPage.save();
        });

        // The saved gym is read back from the API: "Selected: ..." straight after picking is only the form's state.
        await test.step('And the account holder reloads Details', async () => {
          await accountDetailsPage.reload();
        });

        await test.step('Then the details show that gym as their academy', async () => {
          await accountDetailsPage.expectDirectoryAcademy(SEEDED_DIRECTORY_GYM_NAME);
        });
      },
    );

    test.describe('whose account also has an academy typed by hand', () => {
      test.use({ accountProfile: { ...ACCOUNT_WITH_DETAILS, academy: DELETED_ACADEMY } });

      test(
        'account holder should be able to create an account again with the same email after deleting their account',
        {
          tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
          annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
        },
        async ({ playwright, account, accountsPage, accountSignInPage, accountDetailsPage }) => {
          await test.step('Given BJJ Éire competitions are switched on', () => {
            givenCompetitionsSwitchedOn();
          });

          await test.step('And an account holder signed in with a fresh account that has competitor details', async () => {
            await accountSignInPage.startSignedIn(account.session);
            await accountsPage.navigate();
            await accountDetailsPage.waitUntilDetailsShown();
          });

          await test.step('When the account holder deletes their account', async () => {
            await accountDetailsPage.deleteAccount();
            await accountSignInPage.waitUntilAskedToSignIn();
          });

          await test.step('And the account holder signs in again with the same email', async () => {
            // Setup, not the visitor's path: the API refuses a token whose whole-second `iat` is not later than the
            // deletion (`MongoRevokedCompetitors`), so a sign-in in the deletion's own second signs in and then cannot
            // load the account (competitions finding F24, which this scenario does not cover). Wait until the API
            // itself accepts a fresh sign-in for this email; the sign-in below is then accepted too. The probe writes
            // nothing. The account fixture's teardown deletes the account this sign-in creates, by the same email.
            await waitUntilApiAcceptsSignIn(playwright, account.email);
            await accountSignInPage.signInWithEmail(account.email);
          });

          await test.step('Then the visitor is offered to create their account', async () => {
            await accountDetailsPage.expectCreateFormShown();
          });

          await test.step('And the first name and last name are empty', async () => {
            await accountDetailsPage.expectNamesEmpty();
          });

          await test.step('And no competitor details are offered (date of birth, belt, gender, nationality or academy)', async () => {
            await accountDetailsPage.expectNoCompetitorDetailsAsked();
          });

          await test.step('And no competitor details are shown as saved', async () => {
            await accountDetailsPage.expectNoCompetitorDetailsShownAsSaved({
              belt: 'Blue',
              academy: DELETED_ACADEMY,
            });
          });

          await test.step('And no "Saved." notice is shown', async () => {
            await accountDetailsPage.expectNoSavedNotice();
          });
        },
      );
    });
  });

  test.describe('with a signed-in account holder who has a name', () => {
    test(
      'account holder should see no medals and no competitions entered before any results',
      {
        tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'functional',
          type: 'regression',
        }),
      },
      async ({ namedAccount, accountsPage, accountSignInPage, accountDetailsPage }) => {
        await test.step('Given BJJ Éire competitions are switched on', () => {
          givenCompetitionsSwitchedOn();
        });

        await test.step('And an account holder signed in with a fresh account that has a name', async () => {
          await accountSignInPage.startSignedIn(namedAccount.session);
        });

        await test.step('When the account holder opens Details in their account', async () => {
          await accountsPage.navigate();
          await accountDetailsPage.waitUntilDetailsShown();
        });

        await test.step('Then the account shows 0 gold, 0 silver and 0 bronze', async () => {
          await accountDetailsPage.expectMedals({ gold: 0, silver: 0, bronze: 0 });
        });

        await test.step('And the account says they have not entered a competition yet', async () => {
          await accountDetailsPage.expectNoCompetitionsEntered();
        });
      },
    );
  });
});
