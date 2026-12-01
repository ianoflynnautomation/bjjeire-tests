import { faker } from '@faker-js/faker';
import { expect, type APIRequestContext, type APIResponse, type PlaywrightWorkerArgs } from '@playwright/test';
import { z } from 'zod';
import { env } from '@shared/config';
import { API_ROUTES } from './routes';
import { expectSchema } from './schemas';

// Local sign-in for the local stack (`bjjeire.local-sign-in.enabled`, `@local-sign-in` specs). Two routes, hidden from the
// published OpenAPI document, so these shapes are hand-written from the app's `LocalSignInController` and the
// `account/` package (`AccountDto`, `SaveAccountCommand`, `SaveCompetitorDetailsCommand`; accounts slice 1, ADR-0019):
//   POST /api/v1/local-sign-in/account  body `{email}`: an account token; the same email is always the same account
//   POST /api/v1/local-sign-in          no body: an organiser token
// Replace the account shapes with the generated ones once `contract:pull` brings them in. Nothing here belongs to a
// feature slice, so any feature's fixtures and specs may use it.

const issuedTokenSchema = z.object({ accessToken: z.string().min(1), expiresAt: z.string().min(1) });

/** A local session as the SPA keeps it in `sessionStorage`: `{accessToken, expiresAt}`. */
export type LocalSession = z.infer<typeof issuedTokenSchema>;

type PlaywrightApi = PlaywrightWorkerArgs['playwright'];

const bearer = (accessToken: string): Record<string, string> => ({ authorization: `Bearer ${accessToken}` });

/** An API context on the API origin, not the UI's, so a UI test reaches the same routes. */
export function newLocalApiContext(playwright: PlaywrightApi): Promise<APIRequestContext> {
  return playwright.request.newContext({
    baseURL: env.apiUrl,
    ignoreHTTPSErrors: env.acceptInvalidCerts,
    extraHTTPHeaders: { 'content-type': 'application/json' },
  });
}

async function issue(request: APIRequestContext, route: string, data?: unknown): Promise<LocalSession> {
  const response = await request.post(route, data === undefined ? {} : { data });
  if (!response.ok()) {
    throw new Error(
      `POST ${route} → ${response.status()}: the stack has no local sign-in. Set LOCAL_SIGN_IN=off to skip @local-sign-in specs.\n${await response.text()}`,
    );
  }
  return expectSchema(issuedTokenSchema, await response.json());
}

// ---- Account ------------------------------------------------------------------------------------------------------

export type AccountProfileOptions = Readonly<{
  gender: 'MALE' | 'FEMALE';
  belt: 'WHITE' | 'BLUE' | 'PURPLE' | 'BROWN' | 'BLACK';
  /** ISO date, `YYYY-MM-DD`. */
  dateOfBirth: string;
  /** A typed academy name; null or absent means none. Never a seeded gym name. */
  academy?: string;
  affiliation?: string;
}>;

/** An account the test owns. `email` and `displayName` are built from a faker token, never a seeded name. */
export type LocalAccount = Readonly<{
  email: string;
  displayName: string;
  token: string;
  /** The SPA's local session, to seed `sessionStorage[LOCAL_ACCOUNT_SESSION_KEY]` for a UI test that starts signed in. */
  session: LocalSession;
  authHeaders: Readonly<Record<string, string>>;
}>;

const TOKEN_LENGTH = 12;

/** A fresh identity: `PW <token>` as the display name and `pw-<token>@example.test` as the email. */
export function newAccountIdentity(): Readonly<{ email: string; displayName: string }> {
  const token = faker.string.alphanumeric({ length: TOKEN_LENGTH, casing: 'lower' });
  return { email: `pw-${token}@example.test`, displayName: `PW ${token}` };
}

/** `POST /api/v1/local-sign-in/account`. The same email is always the same account. */
export function signInLocalAccount(request: APIRequestContext, email: string): Promise<LocalSession> {
  return issue(request, API_ROUTES.localSignInAccount, { email });
}

/** Fields of a save body a spec row may change: the account's own, or the nested `competitorDetails`. */
export type AccountBodyChange = Readonly<{
  account?: Readonly<Record<string, unknown>>;
  details?: Readonly<Record<string, unknown>>;
}>;

/**
 * The body of a complete account save (`PUT /api/v1/account/me`): name at the top, the competitor fields under
 * `competitorDetails`. Spec rows change one field of it to prove a refusal.
 */
export function accountBody(
  firstName: string,
  profile: AccountProfileOptions,
  change: AccountBodyChange = {},
): Record<string, unknown> {
  return {
    firstName,
    lastName: 'Tester',
    ...change.account,
    competitorDetails: {
      nationality: 'IE',
      dateOfBirth: profile.dateOfBirth,
      gender: profile.gender,
      belt: profile.belt,
      academy: profile.academy ? { name: profile.academy } : null,
      ...(profile.affiliation ? { affiliation: profile.affiliation } : {}),
      ...change.details,
    },
  };
}

/**
 * Saves the signed-in account's name and, when `profile` is given, its competitor details. Without `profile` the
 * competitor details are left as they are (the app's rule), so a name-only save cannot erase them. The first name
 * defaults to the display name.
 */
export async function saveAccount(
  request: APIRequestContext,
  account: Pick<LocalAccount, 'authHeaders' | 'displayName'>,
  options: Readonly<{ firstName?: string; lastName?: string; profile?: AccountProfileOptions }> = {},
): Promise<void> {
  const firstName = options.firstName ?? account.displayName;
  const body = options.profile
    ? accountBody(firstName, options.profile, options.lastName ? { account: { lastName: options.lastName } } : {})
    : { firstName, lastName: options.lastName ?? 'Tester' };
  const response = await request.put(API_ROUTES.accountMe, { headers: account.authHeaders, data: body });
  if (!response.ok()) throw new Error(`PUT ${API_ROUTES.accountMe} → ${response.status()}\n${await response.text()}`);
}

// Placeholder until the contract publishes the account DTO (the route needs an account token, so the published
// document may never carry it): the fields these specs read. Before a first save only `email`, `profileComplete` and
// `saved` are set.
const ownAccountSchema = z.object({
  email: z.string(),
  profileComplete: z.boolean(),
  saved: z.boolean(),
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  competitorDetails: z
    .object({
      gender: z.string().nullish(),
      belt: z.string().nullish(),
      dateOfBirth: z.string().nullish(),
      nationality: z.string().nullish(),
    })
    .nullish(),
});
export type OwnAccount = z.infer<typeof ownAccountSchema>;

/** The account's own record, schema-checked. Status 200 is asserted by the check. */
export async function getOwnAccount(request: APIRequestContext, token: string): Promise<OwnAccount> {
  const response = await requestOwnAccount(request, token);
  if (!response.ok()) throw new Error(`GET ${API_ROUTES.accountMe} → ${response.status()}\n${await response.text()}`);
  return expectSchema(ownAccountSchema, await response.json());
}

/** The account's own record, for the caller to assert on. */
export function requestOwnAccount(request: APIRequestContext, token: string): Promise<APIResponse> {
  return request.get(API_ROUTES.accountMe, { headers: bearer(token) });
}

const FIRST_RETRY_MS = 250;
const SECOND_RETRY_MS = 500;
const LATER_RETRY_MS = 1000;
const RETRY_SIGN_IN_INTERVALS_MS = [FIRST_RETRY_MS, SECOND_RETRY_MS, LATER_RETRY_MS];
const RETRY_SIGN_IN_TIMEOUT_MS = 10_000;
const HTTP_OK_MIN = 200;
const HTTP_OK_MAX = 300;
const HTTP_UNAUTHORIZED = 401;
const HTTP_NOT_FOUND = 404;

/**
 * Removes the account at the end of a test (`DELETE /api/v1/account/me`). A 401 on the first delete is ambiguous (the
 * account was already deleted, so its token is revoked, or the token is simply bad), so it is not trusted: sign in
 * again with the email and delete with the fresh token. The app refuses a token issued in the same second as a deletion
 * (`iat` has whole seconds), so the fresh sign-in is retried until a token is accepted. A 2xx or 404 ends it; anything
 * else fails loudly, naming the email, and that includes a 409 `has-active-registration`.
 */
export async function removeLocalAccount(
  request: APIRequestContext,
  account: Readonly<{ email: string; token: string }>,
): Promise<void> {
  const first = await request.delete(API_ROUTES.accountMe, { headers: bearer(account.token) });
  if (first.ok() || first.status() === HTTP_NOT_FOUND) return;
  if (first.status() !== HTTP_UNAUTHORIZED) {
    throw new Error(
      `Teardown of ${account.email}: DELETE ${API_ROUTES.accountMe} → ${first.status()}\n${await first.text()}`,
    );
  }
  // Only a 401 (a token from the same second as the deletion) is retried; any other answer ends the poll at once.
  let last: { status: number; body: string } | undefined;
  await expect
    .poll(
      async () => {
        const fresh = await signInLocalAccount(request, account.email);
        const response = await request.delete(API_ROUTES.accountMe, { headers: bearer(fresh.accessToken) });
        last = { status: response.status(), body: await response.text() };
        return last.status;
      },
      {
        message: `Teardown of ${account.email}: still 401 after a fresh sign-in, so the account may be left behind`,
        intervals: RETRY_SIGN_IN_INTERVALS_MS,
        timeout: RETRY_SIGN_IN_TIMEOUT_MS,
      },
    )
    .not.toBe(HTTP_UNAUTHORIZED);
  const settled = last;
  if (
    settled &&
    !(settled.status >= HTTP_OK_MIN && settled.status < HTTP_OK_MAX) &&
    settled.status !== HTTP_NOT_FOUND
  ) {
    throw new Error(
      `Teardown of ${account.email}: DELETE ${API_ROUTES.accountMe} with a fresh token → ${settled.status}\n${settled.body}`,
    );
  }
}

/**
 * Signs in a fresh account, saves its name and competitor details when `profile` is given, runs `use`, then deletes the
 * account (also when the test failed). Creates no sign-up, so deleting is always allowed.
 */
export async function withLocalAccount(
  playwright: PlaywrightApi,
  profile: AccountProfileOptions | undefined,
  use: (account: LocalAccount) => Promise<void>,
): Promise<void> {
  const context = await newLocalApiContext(playwright);
  try {
    const identity = newAccountIdentity();
    const session = await signInLocalAccount(context, identity.email);
    const account: LocalAccount = {
      email: identity.email,
      displayName: identity.displayName,
      token: session.accessToken,
      session,
      authHeaders: bearer(session.accessToken),
    };
    try {
      if (profile) await saveAccount(context, account, { profile });
      await use(account);
    } finally {
      await removeLocalAccount(context, account);
    }
  } finally {
    await context.dispose();
  }
}

// ---- Organiser ----------------------------------------------------------------------------------------------------

/** An organiser signed in through the local route. It owns no record, so there is nothing to delete afterwards. */
export type LocalOrganiser = Readonly<{
  token: string;
  /** The SPA's local session, to seed `sessionStorage[LOCAL_ORGANISER_SESSION_KEY]` for a UI test that starts signed in. */
  session: LocalSession;
  authHeaders: Readonly<Record<string, string>>;
}>;

/** `POST /api/v1/local-sign-in`, no body. */
export async function signInLocalOrganiser(request: APIRequestContext): Promise<LocalOrganiser> {
  const session = await issue(request, API_ROUTES.localSignIn);
  return { token: session.accessToken, session, authHeaders: bearer(session.accessToken) };
}

/** Signs in an organiser and runs `use`. */
export async function withLocalOrganiser(
  playwright: PlaywrightApi,
  use: (organiser: LocalOrganiser) => Promise<void>,
): Promise<void> {
  const context = await newLocalApiContext(playwright);
  try {
    await use(await signInLocalOrganiser(context));
  } finally {
    await context.dispose();
  }
}
