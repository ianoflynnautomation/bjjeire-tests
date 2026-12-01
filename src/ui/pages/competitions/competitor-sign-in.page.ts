import { expect, type Locator, type Page } from '@playwright/test';
import { COMPETITOR_SIGN_IN_COPY, COMPETITOR_SIGN_IN_TEST_IDS as IDS } from './competitions.constants';
import { LOCAL_ACCOUNT_SESSION_KEY, seedLocalSession } from '@ui/support/local-session';

/** The competitor sign-in the app shows over a page that needs an account (the local email form on the local stack). */
export class CompetitorSignInPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(IDS.root);
  }

  /** Opens the pages already signed in: seeds the SPA's local session before it loads (see `seedLocalSession`). Call it before navigating. */
  async startSignedIn(session: Readonly<{ accessToken: string; expiresAt: string }>): Promise<void> {
    await seedLocalSession(this.page, LOCAL_ACCOUNT_SESSION_KEY, session);
  }

  async expectAskedToSignIn(): Promise<void> {
    await expect(this.root.getByRole('heading', { name: COMPETITOR_SIGN_IN_COPY.heading, exact: true })).toBeVisible();
  }

  /** Signs in through the local form with this email; the same email is always the same competitor. */
  async signInWithEmail(email: string): Promise<void> {
    await this.root.getByLabel(COMPETITOR_SIGN_IN_COPY.emailLabel).fill(email);
    await this.root.getByTestId(IDS.button).click();
  }
}
