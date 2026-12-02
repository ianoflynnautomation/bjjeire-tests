import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import {
  ACCOUNT_ORDER_NOT_FOUND_COPY as NOT_FOUND_COPY,
  ACCOUNT_ORDER_RESUME_LABEL,
  ACCOUNT_ORDER_TEST_IDS as IDS,
  ACCOUNT_ROUTES,
  ACCOUNT_SIGN_IN_TEST_IDS as SIGN_IN_IDS,
} from './accounts.constants';

/** One order of the signed-in account (`/account/orders/<id>`), reached from the Orders list. */
export class AccountOrderPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(IDS.root);
  }

  private get signIn(): Locator {
    return this.page.getByTestId(SIGN_IN_IDS.root);
  }

  private get notFound(): Locator {
    return this.page.getByTestId(IDS.notFound);
  }

  /** The order's own number, items, totals and address, wherever on the page they would show. */
  private get orderDetails(): Locator[] {
    return [IDS.number, IDS.line, IDS.items, IDS.delivery, IDS.total, IDS.address].map(id => this.page.getByTestId(id));
  }

  async goTo(id: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.order(id), this.root);
  }

  /** Opens the order's address with nobody signed in and returns once the page asks the visitor to sign in. */
  async goToSignedOut(id: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.order(id), this.signIn);
  }

  /** Opens an order's address signed in as an account that does not own it; returns once the page says so. */
  async goToNotInAccount(id: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.order(id), this.notFound);
  }

  /** Opens the order's address again as a full reload; returns once the app has mounted, whatever it then shows. */
  async reopen(id: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.order(id), this.page.getByRole('main'));
  }

  /** The address is exactly this order's, ending there: not the orders list, and not a query or sub-path. */
  async expectOnOrderAddress(id: string): Promise<void> {
    const escaped = ACCOUNT_ROUTES.order(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await expect(this.page).toHaveURL(new RegExp(`^https?://[^/]+${escaped}$`));
  }

  /** Readiness only, asserts nothing: returns once the items and the delivery address are on screen, so a scan sees loaded content. */
  async waitUntilLoaded(): Promise<void> {
    await this.root.getByTestId(IDS.line).first().waitFor();
    await this.root.getByTestId(IDS.address).waitFor();
  }

  async expectNumber(number: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.number)).toContainText(number);
  }

  async expectStatus(status: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.status)).toHaveText(status);
  }

  /** The one line of the order: product, size and quantity as the page words them, and its price. */
  async expectLine(text: string, price: string): Promise<void> {
    const line = this.root.getByTestId(IDS.line);
    await expect(line).toHaveCount(1);
    await expect(line).toContainText(text);
    await expect(line).toContainText(price);
  }

  /** The sentence under the status that tells the shopper where the order stands. */
  async expectMessage(text: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.message)).toHaveText(text);
  }

  /** Absence check anchored on the loaded order (its number is shown): no way back to payment. */
  async expectNoReturnToPayment(): Promise<void> {
    await expect(this.root.getByTestId(IDS.number)).toBeVisible();
    await expect(this.root.getByTestId(IDS.resume)).toHaveCount(0);
    await expect(this.root.getByRole('button', { name: ACCOUNT_ORDER_RESUME_LABEL })).toHaveCount(0);
  }

  /** Every line of the order, in order: product, size and quantity as the page words each one. */
  async expectLines(texts: readonly string[]): Promise<void> {
    const lines = this.root.getByTestId(IDS.line);
    await expect(lines).toHaveCount(texts.length);
    for (const [index, text] of texts.entries()) await expect(lines.nth(index)).toContainText(text);
  }

  async expectItemsTotal(amount: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.items)).toHaveText(amount);
  }

  async expectDelivery(amount: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.delivery)).toHaveText(amount);
  }

  async expectPaid(amount: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.total)).toHaveText(amount);
  }

  /** The address block, one line per row: name, street, town and county, postcode, country. */
  async expectAddress(lines: readonly string[]): Promise<void> {
    await expect(this.root.getByTestId(IDS.address)).toHaveText(lines.join('\n'));
  }

  /** None of the order's number, items, total or address is shown. Waits for the sign-in first, so it never passes on a page still loading. */
  async expectNoOrderDetailsBesideSignIn(): Promise<void> {
    await expect(this.signIn).toBeVisible();
    for (const detail of this.orderDetails) await expect(detail).toBeHidden();
  }

  async expectNotInThisAccount(): Promise<void> {
    await expect(this.notFound).toContainText(NOT_FOUND_COPY.message);
  }

  async expectNamesEmail(email: string): Promise<void> {
    await expect(this.notFound).toContainText(email);
  }

  /** The message is shown and none of the order's number, items, total or address is. */
  async expectNoOrderDetailsBesideMessage(): Promise<void> {
    await expect(this.notFound).toBeVisible();
    for (const detail of this.orderDetails) await expect(detail).toBeHidden();
  }

  async expectOffersAnotherEmail(): Promise<void> {
    await expect(this.notFound.getByRole('button', { name: NOT_FOUND_COPY.otherEmail, exact: true })).toBeVisible();
  }

  async chooseAnotherEmail(): Promise<void> {
    await this.notFound.getByRole('button', { name: NOT_FOUND_COPY.otherEmail, exact: true }).click();
  }
}
