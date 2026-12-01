import { expect, type Locator, type Page } from '@playwright/test';
import { gotoAppShell, gotoRoute, waitForRouteMounted } from '@ui/support';
import { ACCOUNT_DETAILS_TEST_IDS, ACCOUNT_ROUTES, ACCOUNT_TABS_LABEL } from './accounts.constants';

/** The signed-in account: Details, Sign-ups and Orders. Locators are added as scenarios are rehearsed. */
export class AccountsPage {
  constructor(private readonly page: Page) {}

  private get main(): Locator {
    return this.page.getByRole('main');
  }

  async navigate(): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.profile, this.main);
  }

  /** Starts a journey on the Competitions page, where the header's account entry is followed. */
  async startOnCompetitions(): Promise<void> {
    await gotoAppShell(this.page, ACCOUNT_ROUTES.competitions);
  }

  /** Starts a journey on the home page, where the header's account entry is read. */
  async startOnHome(): Promise<void> {
    await gotoAppShell(this.page, ACCOUNT_ROUTES.home);
  }

  /** Signed out: none of the account page (and so none of an account's details) is on screen. */
  async expectNoAccountDetailsShown(): Promise<void> {
    await expect(this.page.getByTestId(ACCOUNT_DETAILS_TEST_IDS.root)).toHaveCount(0);
  }

  /** The account's section tabs, in order, read from the navigation the account pages share. */
  async expectSections(sections: readonly string[]): Promise<void> {
    const tabs = this.page.getByRole('navigation', { name: ACCOUNT_TABS_LABEL });
    await expect(tabs.getByRole('link')).toHaveText([...sections]);
  }

  /**
   * No visible text calls the account a "competitor account" (the old name). The bare word stays legitimate: the app
   * says "competitor details" for the details asked at a first sign-up.
   */
  async expectNoCompetitorWording(): Promise<void> {
    await expect(this.page.locator('body')).not.toContainText(/competitor(?:'s)? account/i);
  }

  async verifyIsLoaded(): Promise<void> {
    await waitForRouteMounted(this.main);
    await expect(this.page).toHaveURL(new RegExp(`${ACCOUNT_ROUTES.profile}$`));
    await expect(this.main).toBeVisible();
  }
}
