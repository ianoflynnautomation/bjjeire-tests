import { test as base, expect } from '@playwright/test';
import {
  apiAuthHeaders,
  withLocalAccount,
  withLocalOrganiser,
  type AccountProfileOptions,
  type LocalAccount,
  type LocalOrganiser,
} from '@api/support';
import { buildTraceHeaders, testTraceContext, traceAnnotations } from '@shared/otel/trace-context';

export type ApiOptions = {
  /**
   * How the request context authenticates.
   *
   * `'default'` follows the environment: a bearer token on protected targets
   * (dev/staging), nothing locally. `'none'` withholds the bearer so a spec can
   * assert the API rejects an anonymous caller — an *option*, so a whole file
   * opts in with `test.use({ requestAuth: 'none' })` and every other spec keeps
   * the default. Cloudflare Access headers are unaffected: they get the request
   * past the edge, which is a separate concern from the API's own authorization.
   */
  requestAuth: 'default' | 'none';
  /** Save this name and competitor details for `account`; `undefined` signs in without saving. */
  accountProfile: AccountProfileOptions | undefined;
};

export type ApiFixtures = {
  /**
   * An account the test owns, for `@local-sign-in` specs: a fresh `pw-<token>@example.test` account signed in through the
   * stack's local route, deleted after the test (rule 5 of the data policy). Creates no sign-up. Use it with
   * `requestAuth: 'none'` so the call carries the account's own bearer, not the environment's.
   */
  account: LocalAccount;
  /** An organiser signed in through the stack's local route (`POST /api/v1/local-sign-in`); `authHeaders` carry its bearer. */
  organiser: LocalOrganiser;
};

export const test = base.extend<ApiOptions & ApiFixtures>({
  requestAuth: ['default', { option: true }],
  accountProfile: [undefined, { option: true }],
  account: ({ playwright, accountProfile }, use) => withLocalAccount(playwright, accountProfile, use),
  organiser: ({ playwright }, use) => withLocalOrganiser(playwright, use),

  extraHTTPHeaders: async ({ extraHTTPHeaders, requestAuth }, use, testInfo) => {
    const trace = testTraceContext(testInfo.testId, testInfo.retry);
    testInfo.annotations.push(...traceAnnotations(trace));

    await use({
      ...extraHTTPHeaders,
      ...buildTraceHeaders(trace),
      ...(requestAuth === 'none' ? {} : await apiAuthHeaders()),
    });
  },
});

export { expect };
