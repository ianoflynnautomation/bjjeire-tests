import { AccountCheckoutCompletePage } from '@ui/pages/accounts/account-checkout-complete.page';
import { AccountCheckoutPage } from '@ui/pages/accounts/account-checkout.page';
import { AccountOrderPage } from '@ui/pages/accounts/account-order.page';
import { AccountOrdersPage } from '@ui/pages/accounts/account-orders.page';
import { AccountDetailsPage } from '@ui/pages/accounts/account-details.page';
import { AccountSignUpStepPage } from '@ui/pages/accounts/account-sign-up-step.page';
import { AccountSignUpsPage } from '@ui/pages/accounts/account-sign-ups.page';
import { AccountSignInPage } from '@ui/pages/accounts/account-sign-in.page';
import { AccountsPage } from '@ui/pages/accounts/accounts.page';
import {
  newLocalApiContext,
  saveAccount,
  signInLocalAccount,
  type LocalAccount,
  type LocalSession,
} from '@api/support/local-sign-in';
import { SEEDED_ACCOUNT_BUYER, SEEDED_ACCOUNT_MEDALLIST, SEEDED_ACCOUNT_SHOPPER } from './seeded';
import type { Page } from '@playwright/test';
import { test as core, expect } from '@ui/fixtures';
import { abortSubmitPosts, ORDER_SUBMIT_ROUTE } from '@ui/fixtures/local-sign-in.fixture';
import { ALL_FEATURES_ENABLED } from '@ui/fixtures/feature-flags.fixture';
import { pageFixture } from '@ui/fixtures/page-fixture';
import { OWN_ACCOUNT_API_ROUTE } from '@ui/pages/accounts/accounts.constants';

/** The writes to the account's own record (`PUT` saves it, `DELETE` removes it). */
const ACCOUNT_WRITE_METHODS = ['PUT', 'DELETE'] as const;

/**
 * A session for a seeded account, which is shared by every run: read-only. Like the shared `account` fixture's guard,
 * the page's `PUT` and `DELETE` to `/api/v1/account/me` are aborted and recorded, and the test fails in teardown if
 * the page sent one (deleting the medallist would anonymise its seeded medals until the next reseed). The seeded
 * shopper owns a real order and checkout opens a Stripe payment, so a `POST` to the order route is aborted and
 * recorded the same way. Teardown otherwise only drops the session.
 */
async function useSeededSession(
  page: Page,
  playwright: Parameters<typeof newLocalApiContext>[0],
  email: string,
  use: (session: LocalSession) => Promise<void>,
): Promise<void> {
  const assertNoWrites = await guardSeededWrites(page, email);
  const context = await newLocalApiContext(playwright);
  try {
    await use(await signInLocalAccount(context, email));
  } finally {
    await context.dispose();
  }
  assertNoWrites();
}

/**
 * Aborts and records the writes a UI test must never send for a seeded account (see `useSeededSession`), and returns
 * the check that fails the test if the page sent one. For a test that signs in through the form itself.
 */
async function guardSeededWrites(page: Page, email: string): Promise<() => void> {
  const blockedAccountWrites = await abortSubmitPosts(page, OWN_ACCOUNT_API_ROUTE, ACCOUNT_WRITE_METHODS);
  const blockedOrders = await abortSubmitPosts(page, ORDER_SUBMIT_ROUTE);
  return () => {
    expect(blockedAccountWrites, `a UI test must never save or delete the seeded account ${email}`).toEqual([]);
    expect(blockedOrders, 'a UI test must never submit an order: it opens a Stripe payment').toEqual([]);
  };
}

export type AccountsUiFixtures = {
  accountsPage: AccountsPage;
  accountSignInPage: AccountSignInPage;
  accountDetailsPage: AccountDetailsPage;
  accountSignUpsPage: AccountSignUpsPage;
  accountSignUpStepPage: AccountSignUpStepPage;
  accountCheckoutPage: AccountCheckoutPage;
  accountCheckoutCompletePage: AccountCheckoutCompletePage;
  accountOrdersPage: AccountOrdersPage;
  accountOrderPage: AccountOrderPage;
  /** The `account` fixture's account with its name saved and no competitor details, as a new account holder has. */
  namedAccount: LocalAccount;
  /** A session for the seeded medallist. Read-only: a `PUT` or `DELETE` of the account is aborted and fails the test. */
  medallistSession: LocalSession;
  /** A session for the seeded shopper. Read-only like `medallistSession`, and an order `POST` is aborted too. */
  shopperSession: LocalSession;
  /** A session for the seeded buyer (the second shopper). Read-only like `shopperSession`. */
  buyerSession: LocalSession;
  /**
   * Guards the seeded shopper like `shopperSession` but signs nothing in: for a test that types the email into the
   * sign-in form. Resolves to the shopper's email. Aborted writes fail the test in teardown.
   */
  guardedShopper: string;
};

export const test = core.extend<AccountsUiFixtures>({
  accountsPage: pageFixture(AccountsPage),
  accountSignInPage: pageFixture(AccountSignInPage),
  accountDetailsPage: pageFixture(AccountDetailsPage),
  accountSignUpsPage: pageFixture(AccountSignUpsPage),
  accountSignUpStepPage: pageFixture(AccountSignUpStepPage),
  accountCheckoutPage: pageFixture(AccountCheckoutPage),
  accountCheckoutCompletePage: pageFixture(AccountCheckoutCompletePage),
  accountOrdersPage: pageFixture(AccountOrdersPage),
  accountOrderPage: pageFixture(AccountOrderPage),
  namedAccount: async ({ account, playwright }, use) => {
    const context = await newLocalApiContext(playwright);
    try {
      await saveAccount(context, account);
    } finally {
      await context.dispose();
    }
    await use(account);
  },
  medallistSession: async ({ page, playwright }, use) => {
    await useSeededSession(page, playwright, SEEDED_ACCOUNT_MEDALLIST.email, use);
  },
  shopperSession: async ({ page, playwright }, use) => {
    await useSeededSession(page, playwright, SEEDED_ACCOUNT_SHOPPER.email, use);
  },
  buyerSession: async ({ page, playwright }, use) => {
    await useSeededSession(page, playwright, SEEDED_ACCOUNT_BUYER.email, use);
  },
  guardedShopper: async ({ page }, use) => {
    const assertNoWrites = await guardSeededWrites(page, SEEDED_ACCOUNT_SHOPPER.email);
    await use(SEEDED_ACCOUNT_SHOPPER.email);
    assertNoWrites();
  },
});

/**
 * Option values every accounts spec runs with — each of them calls
 * `test.use(accountsTestConfig)`. The account exists while `BjjEireCompetitions` or `Merch` is on, so both are
 * pinned on in the browser: the header's account entry and every account page never depend on the environment's
 * flag fetch. A spec about one flag alone narrows `featureFlagOverrides` in its own file.
 */
export const accountsTestConfig: Parameters<typeof test.use>[0] = {
  featureFlagOverrides: { ...ALL_FEATURES_ENABLED, BjjEireCompetitions: true, Merch: true },
};

export { expect };
