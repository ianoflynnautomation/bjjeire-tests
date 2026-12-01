import { expect, type Locator, type Page } from '@playwright/test';
import {
  ACCOUNT_SIGN_UPS_COPY as COPY,
  ACCOUNT_SIGN_UPS_TEST_IDS as IDS,
  ACCOUNT_TAB_TEST_IDS,
  OWN_SIGN_UPS_API_ROUTE,
} from './accounts.constants';

/** Sign-ups (`/account/signups`): the signed-in account's own competition sign-ups. */
export class AccountSignUpsPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(IDS.root);
  }

  /**
   * Chooses the Sign-ups tab and waits for the list to load, so what shows next is the account's real list. A list that
   * does not load throws here, naming the status: an error page would otherwise read as "nothing listed".
   */
  async openFromTab(): Promise<void> {
    const loaded = this.page.waitForResponse(
      response => response.request().method() === 'GET' && OWN_SIGN_UPS_API_ROUTE.test(response.url()),
    );
    await this.page.getByTestId(ACCOUNT_TAB_TEST_IDS.signUps).click();
    const response = await loaded;
    if (!response.ok()) throw new Error(`${response.url()} did not load the account's sign-ups: ${response.status()}`);
  }

  async expectEmptyMessage(): Promise<void> {
    await expect(this.root.getByRole('heading', { name: COPY.heading })).toBeVisible();
    await expect(this.root.getByTestId(IDS.empty)).toContainText(COPY.empty);
  }

  async expectNoSignUpsListed(): Promise<void> {
    await expect(this.root.getByTestId(IDS.row)).toHaveCount(0);
  }
}
