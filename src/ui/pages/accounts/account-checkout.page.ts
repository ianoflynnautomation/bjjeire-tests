import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import {
  ACCOUNT_CHECKOUT_COPY as COPY,
  ACCOUNT_CHECKOUT_ROUTE,
  ACCOUNT_CHECKOUT_TEST_IDS as CHECKOUT,
  ACCOUNT_PRODUCT_ROUTE,
  ACCOUNT_PRODUCT_TEST_IDS as PRODUCT,
} from './accounts.constants';

/** Merch checkout as a signed-in account holder sees it: the basket is client-side, so it is filled on a product page. */
export class AccountCheckoutPage {
  constructor(private readonly page: Page) {}

  private get product(): Locator {
    return this.page.getByTestId(PRODUCT.root);
  }

  private get checkout(): Locator {
    return this.page.getByTestId(CHECKOUT.root);
  }

  /** Puts one of this in-stock size of the product in the basket, and waits until the basket shows it. */
  async addToBasket(slug: string, size: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_PRODUCT_ROUTE(slug), this.product);
    await this.product
      .getByTestId(PRODUCT.sizes)
      .getByTestId(PRODUCT.size)
      .filter({ hasText: new RegExp(`^${size}$`) })
      .click();
    await this.product.getByTestId(PRODUCT.addToBasket).click();
    await this.page.getByTestId(PRODUCT.basketCount).filter({ hasText: /^1$/ }).waitFor();
  }

  async goTo(): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_CHECKOUT_ROUTE, this.checkout);
  }

  async expectName(name: string): Promise<void> {
    await expect(this.checkout.getByLabel(COPY.name, { exact: true })).toHaveValue(name);
  }

  /** The email is the account's and the field cannot be edited (read-only, not just filled in). */
  async expectEmailLocked(email: string): Promise<void> {
    const field = this.checkout.getByLabel(COPY.email, { exact: true });
    await expect(field).toHaveValue(email);
    await expect(field).not.toBeEditable();
  }

  async expectKeptInAccount(): Promise<void> {
    await expect(this.checkout.getByTestId(CHECKOUT.signedIn)).toHaveText(COPY.keptInAccount);
  }
}
