import { expect, type Locator, type Page } from '@playwright/test';
import { LOCAL_ACCOUNT_SESSION_KEY, seedLocalSession } from '@ui/support/local-session';
import { ACCOUNT_SIGN_IN_COPY, ACCOUNT_SIGN_IN_TEST_IDS as IDS } from './accounts.constants';

/** The sign-in the app shows over an account page while nobody is signed in. */
export class AccountSignInPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(IDS.root);
  }

  /** Opens the pages already signed in: seeds the SPA's local session before it loads. Call it before navigating. */
  async startSignedIn(session: Readonly<{ accessToken: string; expiresAt: string }>): Promise<void> {
    await seedLocalSession(this.page, LOCAL_ACCOUNT_SESSION_KEY, session);
  }

  /** Readiness only, asserts nothing: returns once the page asks the visitor to sign in. */
  async waitUntilAskedToSignIn(): Promise<void> {
    await this.root.getByRole('heading', { name: ACCOUNT_SIGN_IN_COPY.heading, exact: true }).waitFor();
  }

  /** Readiness only, asserts nothing: returns once the sign-in has gone. */
  async waitUntilSignedIn(): Promise<void> {
    await this.root.waitFor({ state: 'hidden' });
  }

  async expectAskedToSignIn(): Promise<void> {
    await expect(this.root.getByRole('heading', { name: ACCOUNT_SIGN_IN_COPY.heading, exact: true })).toBeVisible();
  }

  async expectOfferedSignInOrRegistration(): Promise<void> {
    await expect(this.root.getByTestId(IDS.button)).toHaveText(ACCOUNT_SIGN_IN_COPY.button);
  }

  /** Signs in through the local form with this email; the same email is always the same account. */
  async signInWithEmail(email: string): Promise<void> {
    await this.root.getByLabel(ACCOUNT_SIGN_IN_COPY.emailLabel).fill(email);
    await this.root.getByTestId(IDS.button).click();
  }
}
