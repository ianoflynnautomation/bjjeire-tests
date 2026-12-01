import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import { ACCOUNT_ORDERS_COPY, ACCOUNT_ORDERS_TEST_IDS as IDS, ACCOUNT_ROUTES } from './accounts.constants';

/** What an order's row on the list shows, as the seed and the page's wording give it. */
export type OrderRowExpectation = Readonly<{
  number: string;
  placedOn: string;
  itemsText: string;
  total: string;
  status: string;
}>;

/** The signed-in account's Orders list (`/account/orders`). */
export class AccountOrdersPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(IDS.root);
  }

  /** The row of one order, found by its number. Other orders of the account may be listed around it. */
  private rowOf(number: string): Locator {
    return this.page
      .getByTestId(IDS.row)
      .filter({ has: this.page.getByRole('link', { name: `View order ${number}` }) });
  }

  async goTo(): Promise<void> {
    await gotoRoute(this.page, ACCOUNT_ROUTES.orders, this.root);
  }

  /** Readiness only, asserts nothing: returns once the order's row is on the list, so a scan sees loaded content. */
  async waitUntilListed(number: string): Promise<void> {
    await this.rowOf(number).waitFor();
  }

  /** Follows the row's "View order <number>" link, the way an account holder reaches one order. */
  async openOrder(number: string): Promise<void> {
    await this.rowOf(number)
      .getByRole('link', { name: `View order ${number}` })
      .click();
  }

  async expectOrderListed(number: string): Promise<void> {
    await expect(this.rowOf(number)).toBeVisible();
  }

  /** The row's date, items, total and status. */
  async expectOrderShows(order: OrderRowExpectation): Promise<void> {
    const row = this.rowOf(order.number);
    await expect(row).toContainText(`Placed ${order.placedOn}`);
    await expect(row).toContainText(order.itemsText);
    await expect(row).toContainText(order.total);
    await expect(row.getByTestId(IDS.status)).toHaveText(order.status);
  }

  /** Absence check scoped to the order's row: the row is there, and holds no way back to payment. */
  async expectNoReturnToPayment(number: string): Promise<void> {
    const row = this.rowOf(number);
    await expect(row).toBeVisible();
    await expect(row.getByTestId(IDS.resume)).toHaveCount(0);
    await expect(row.getByRole('button', { name: ACCOUNT_ORDERS_COPY.resume })).toHaveCount(0);
  }
}
