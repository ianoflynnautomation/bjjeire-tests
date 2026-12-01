import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import { ACCOUNT_ORDER_TEST_IDS as IDS, ACCOUNT_ROUTES } from './accounts.constants';

/** One order of the signed-in account (`/account/orders/<id>`), reached from the Orders list. */
export class AccountOrderPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(IDS.root);
  }

  async goTo(id: string): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.order(id), this.root);
  }

  /** Readiness only, asserts nothing: returns once the items and the delivery address are on screen, so a scan sees loaded content. */
  async waitUntilLoaded(): Promise<void> {
    await this.root.getByTestId(IDS.line).first().waitFor();
    await this.root.getByTestId(IDS.address).waitFor();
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
}
