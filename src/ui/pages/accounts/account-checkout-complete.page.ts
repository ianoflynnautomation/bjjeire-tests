import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import {
  ACCOUNT_CHECKOUT_COMPLETE_COPY as COPY,
  ACCOUNT_CHECKOUT_COMPLETE_ROUTE,
  ACCOUNT_CHECKOUT_COMPLETE_TEST_IDS as IDS,
  ACCOUNT_ORDER_DETAILS_PATTERN,
} from './accounts.constants';

/** The page Stripe returns the shopper to, `/shop/checkout/complete?session_id=…`. It creates nothing. */
export class AccountCheckoutCompletePage {
  constructor(private readonly page: Page) {}

  private get notFound(): Locator {
    return this.page.getByTestId(IDS.notFound);
  }

  async goToSession(session: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_CHECKOUT_COMPLETE_ROUTE(session), this.page.getByRole('main'));
  }

  async expectCheckoutNotFound(): Promise<void> {
    await expect(this.notFound).toHaveText(new RegExp(COPY.notFound.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  /** Nothing on the page reads as an order: no number, amount, address or line item. */
  async expectNoOrderDetails(): Promise<void> {
    await expect(this.page.getByRole('main')).not.toContainText(ACCOUNT_ORDER_DETAILS_PATTERN);
  }
}
