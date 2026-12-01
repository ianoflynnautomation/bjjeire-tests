// spec: specs/features/accounts.md
import { test, expect } from '@api/fixtures';
import {
  accountBody,
  getOwnAccount,
  removeLocalAccount,
  saveAccount,
  signInLocalAccount,
  API_ROUTES,
  expectProblem,
  featureSwitchedOnGiven,
  ProblemType,
  resourcePath,
  type AccountProfileOptions,
} from '@api/support';
import { squash } from '@squash/annotations';
import { UNPUBLISHED_OBJECT_ID } from '../common/testdata/invalid-values';

// The account's own save. The account is a fresh sign-in the fixture deletes; the fixture sends its own bearer, so the
// environment's is withheld.
test.use({ requestAuth: 'none' });

const VALID_PROFILE: AccountProfileOptions = { gender: 'FEMALE', belt: 'BLUE', dateOfBirth: '1990-01-01' };

// Two days ahead, so the clock boundary between the test and the app cannot flip it.
const DAYS_AHEAD = 2;
const MS_PER_DAY = 86_400_000;
const inTheFuture = (): string => new Date(Date.now() + DAYS_AHEAD * MS_PER_DAY).toISOString().split('T')[0] ?? '';

// The app names the field by its Java path (`CompetitorDetails.DateOfBirth`), not the wire's `competitorDetails.dateOfBirth`;
// confirmed live 2026-11-30.
// An account's valid token must be refused on organiser-only routes. Every request is one the API must refuse before it
// acts, and even a regressed rule would meet an empty body (400) or an id that exists nowhere (404): never a seeded id,
// never a body that would create a record. Raw requests, because a feature never imports another feature's client.
const ORGANISER_ONLY_ROUTES = [
  { route: 'a new gym', method: 'POST', path: API_ROUTES.gyms, data: {} },
  { route: 'a store deletion', method: 'DELETE', path: resourcePath(API_ROUTES.stores, UNPUBLISHED_OBJECT_ID) },
  { route: 'the organiser competition list', method: 'GET', path: `${API_ROUTES.bjjEireCompetitions}/admin` },
  {
    route: "a competition's sign-up list",
    method: 'GET',
    path: `${resourcePath(API_ROUTES.bjjEireCompetitions, UNPUBLISHED_OBJECT_ID)}/registration`,
  },
] as const;

// Account routes. Only the refusal is under test: no request sends a body, and with no token none reaches the app's
// handler, so nothing is changed or removed.
const ACCOUNT_ROUTES = [
  { route: "the account's own details", method: 'GET', path: API_ROUTES.accountMe },
  { route: 'an account save', method: 'PUT', path: API_ROUTES.accountMe },
  { route: 'an account deletion', method: 'DELETE', path: API_ROUTES.accountMe },
  { route: "the account's competition history", method: 'GET', path: API_ROUTES.accountCompetitions },
] as const;

const SQUASH = squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' });

test.describe('Accounts API acceptance', { tag: ['@accounts', '@api', '@squash'] }, () => {
  const givenSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');

  test(
    'client should be refused an account save when the date of birth is in the future',
    { tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'], annotation: SQUASH },
    async ({ request, account }) => {
      await test.step('Given the environment has BJJ Éire competitions switched on', givenSwitchedOn);

      await test.step('And an account holder signed in with a new email', async () => {
        expect((await getOwnAccount(request, account.token)).email).toBe(account.email);
      });

      const response =
        await test.step('When the account holder saves their account with a date of birth in the future', () =>
          request.put(API_ROUTES.accountMe, {
            headers: account.authHeaders,
            data: accountBody(account.displayName, VALID_PROFILE, { details: { dateOfBirth: inTheFuture() } }),
          }));

      await test.step('Then the response is a validation problem naming the date of birth', async () => {
        const body = await expectProblem(response, 400, ProblemType.Validation);
        expect(body.errors ?? []).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ field: 'CompetitorDetails.DateOfBirth', errorCode: 'Past' }),
          ]),
        );
      });

      await test.step('And no account is saved', async () => {
        const saved = await getOwnAccount(request, account.token);
        expect(saved.saved).toBe(false);
        expect(saved.profileComplete).toBe(false);
      });
    },
  );

  for (const { route, method, path, ...rest } of ORGANISER_ONLY_ROUTES) {
    test(
      `client should be refused organiser-only routes with an account token when requesting ${route}`,
      { tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'], annotation: SQUASH },
      async ({ request, account }) => {
        await test.step('Given the environment has BJJ Éire competitions switched on', givenSwitchedOn);

        await test.step('And an account holder signed in with a new email', async () => {
          expect((await getOwnAccount(request, account.token)).email).toBe(account.email);
        });

        const response = await test.step(`When the account holder requests ${route}`, () =>
          request.fetch(path, {
            method,
            headers: account.authHeaders,
            ...('data' in rest ? { data: rest.data } : {}),
          }));

        await test.step('Then the request is refused as forbidden', async () => {
          await expectProblem(response, 403, ProblemType.Forbidden);
        });
      },
    );
  }

  for (const { route, method, path } of ACCOUNT_ROUTES) {
    test(
      `client should be refused the account routes without a token when requesting ${route}`,
      { tag: ['@acceptance', '@bjjeire-competitions-on'], annotation: SQUASH },
      async ({ request, extraHTTPHeaders }) => {
        await test.step('Given the environment has BJJ Éire competitions switched on', () => {
          givenSwitchedOn();
          // The deletion would remove a real account if a token were attached, so prove the context holds none.
          expect(Object.keys(extraHTTPHeaders ?? {}).map(name => name.toLowerCase())).not.toContain('authorization');
        });

        const response = await test.step(`When a client with no token requests ${route}`, () =>
          request.fetch(path, { method }));

        await test.step('Then the response is an unauthorised problem document', async () => {
          await expectProblem(response, 401, ProblemType.Unauthorized);
        });
      },
    );
  }

  test.describe('with a saved account', () => {
    test.use({ accountProfile: VALID_PROFILE });

    test(
      'account holder should keep one account when saving it twice and signing in again with the same email',
      { tag: ['@acceptance', '@bjjeire-competitions-on', '@local-sign-in'], annotation: SQUASH },
      async ({ request, account }) => {
        const secondName = `${account.displayName} second`;

        await test.step('Given the environment has BJJ Éire competitions switched on', givenSwitchedOn);

        await test.step('And an account holder signed in with a fresh account that has competitor details', async () => {
          expect(await getOwnAccount(request, account.token)).toMatchObject({
            email: account.email,
            firstName: account.displayName,
            competitorDetails: {
              gender: VALID_PROFILE.gender,
              belt: VALID_PROFILE.belt,
              dateOfBirth: VALID_PROFILE.dateOfBirth,
            },
            profileComplete: true,
          });
        });

        await test.step('When the account holder saves the account again with a different name and the same competitor details', () =>
          saveAccount(request, account, { firstName: secondName, profile: VALID_PROFILE }));

        const again = await test.step('And the account holder signs in again with the same email', () =>
          signInLocalAccount(request, account.email));

        // The fixture deletes the original account only; a sign-in that wrongly made a new one must not leak it.
        try {
          await test.step('Then the account shows the second name', async () => {
            expect((await getOwnAccount(request, again.accessToken)).firstName).toBe(secondName);
          });

          await test.step('And the account is complete', async () => {
            expect((await getOwnAccount(request, again.accessToken)).profileComplete).toBe(true);
          });
        } finally {
          await removeLocalAccount(request, { email: account.email, token: again.accessToken });
        }
      },
    );
  });
});
