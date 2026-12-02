import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import { SHOP_ADMIN } from './stores.constants';
import type { AdminOrderRow, DashboardStockExpectation } from './stores.types';

/** The organiser's shop admin (`/admin/shop`), behind the organiser sign-in gate. */
export class ShopAdminPage {
  constructor(private readonly page: Page) {}

  private get signInPrompt(): Locator {
    return this.page.getByTestId(SHOP_ADMIN.signInTestId);
  }

  /** The gate's prompt is the anchor: an anonymous browser holds no organiser account. */
  async goTo(): Promise<void> {
    await gotoRoute(this.page, SHOP_ADMIN.route, this.signInPrompt);
  }

  /** For a signed-in organiser (the session is seeded before navigation): the tab bar is the anchor, not the sign-in prompt. */
  async goToSignedIn(): Promise<void> {
    await gotoRoute(this.page, SHOP_ADMIN.route, this.page.getByTestId(SHOP_ADMIN.tabsTestId));
  }

  async openOrdersTab(): Promise<void> {
    await this.page.getByRole('tab', { name: SHOP_ADMIN.ordersTab }).click();
  }

  /** The Dashboard is the admin area's own tab (`/admin/dashboard`), a link in the admin nav beside Shop. */
  async openDashboardTab(): Promise<void> {
    await this.page
      .getByTestId(SHOP_ADMIN.adminTabsTestId)
      .getByRole('link', { name: SHOP_ADMIN.dashboardTab, exact: true })
      .click();
  }

  private stockRowsOf(product: string): Locator {
    const { dashboard } = SHOP_ADMIN;
    return this.page
      .getByTestId(dashboard.stockRowTestId)
      .filter({ has: this.page.getByRole('rowheader', { name: product, exact: true }) });
  }

  private async expectStockRow(row: Locator, left: number, status?: string): Promise<void> {
    const { dashboard } = SHOP_ADMIN;
    await expect(row.getByRole('cell').filter({ hasText: /^\d+$/ })).toHaveText(String(left));
    if (status !== undefined) {
      await expect(row.getByTestId(dashboard.stockStatusTestId)).toHaveText(status);
    }
  }

  /** Each named size shows the stock left, and its status badge when one is given, in the dashboard's stock table. */
  async expectStockRows(expected: readonly DashboardStockExpectation[]): Promise<void> {
    for (const { product, size, left, status } of expected) {
      const row = this.stockRowsOf(product).filter({ has: this.page.getByRole('cell', { name: size, exact: true }) });
      await expect(row).toHaveCount(1);
      await this.expectStockRow(row, left, status);
    }
  }

  /** The product lists `sizeCount` sizes and every one shows the same stock left and status. */
  async expectEverySizeStock(product: string, sizeCount: number, left: number, status: string): Promise<void> {
    const rows = this.stockRowsOf(product);
    await expect(rows).toHaveCount(sizeCount);
    for (const row of await rows.all()) {
      await this.expectStockRow(row, left, status);
    }
  }

  /** Shows only orders in the given status, named as the filter names it ("Dispatched", "Refunded"). */
  async showOnlyOrdersWithStatus(label: string): Promise<void> {
    await this.page.getByTestId(SHOP_ADMIN.orders.statusFilterTestId).selectOption({ label });
  }

  /** Shows only orders whose refund is pending or failed (the Refund filter's one option). */
  async showOnlyOrdersWithUnsettledRefund(): Promise<void> {
    const { orders } = SHOP_ADMIN;
    await this.page.getByTestId(orders.refundFilterTestId).selectOption({ label: orders.unsettledRefundsOption });
  }

  /** Opens the admin overview and reads the "Refunds pending or failed" count once it has loaded. */
  async goToOverview(): Promise<void> {
    const { overview } = SHOP_ADMIN;
    await gotoRoute(this.page, overview.route, this.page.getByTestId(overview.testId));
  }

  /** Reads the count on the overview page the visitor is already on. */
  async readOverviewUnsettledRefunds(): Promise<number> {
    const { overview } = SHOP_ADMIN;
    const value = this.page
      .getByTestId(overview.countTestId)
      .filter({ has: this.page.getByRole('link', { name: overview.unsettledRefundsLabel, exact: true }) })
      .getByTestId(overview.countValueTestId);
    await value.waitFor();
    return Number(await value.textContent());
  }

  /** Waits for the order's row, then reads what it shows. Never acts on the row. */
  async readOrderRow(number: string): Promise<AdminOrderRow> {
    const { orders } = SHOP_ADMIN;
    const row = this.page
      .getByTestId(orders.rowTestId)
      .filter({ has: this.page.getByTestId(orders.rowNumberTestId).getByText(number, { exact: true }) });
    await row.waitFor();
    const [refundNote = null] = await row.getByTestId(orders.rowRefundTestId).allTextContents();
    const [trackingNote = null] = await row.getByText(orders.trackingPrefix).allTextContents();
    return {
      status: (await row.getByTestId(orders.rowStatusTestId).textContent()) ?? '',
      refundNote,
      trackingNote,
      offersMarkDispatched: (await row.getByRole('button', { name: orders.markDispatchedButton }).count()) > 0,
      offersRetryRefund: (await row.getByRole('button', { name: orders.retryRefundButton }).count()) > 0,
    };
  }

  async expectSignInPrompt(): Promise<void> {
    await expect(this.signInPrompt.getByRole('heading', { name: SHOP_ADMIN.signInHeading })).toBeVisible();
    await expect(this.signInPrompt.getByRole('button', { name: SHOP_ADMIN.signInButton })).toBeVisible();
  }

  async expectNoProductListed(): Promise<void> {
    for (const testId of SHOP_ADMIN.listTestIds) {
      await expect(this.page.getByTestId(testId)).toHaveCount(0);
    }
  }

  /** The create form, its heading and buttons, and the product status controls. */
  async expectNoManagementControls(): Promise<void> {
    for (const testId of SHOP_ADMIN.controlTestIds) {
      await expect(this.page.getByTestId(testId)).toHaveCount(0);
    }
    await expect(this.page.getByRole('heading', { name: SHOP_ADMIN.createHeading })).toHaveCount(0);
    for (const name of SHOP_ADMIN.controlButtons) {
      await expect(this.page.getByRole('button', { name })).toHaveCount(0);
    }
  }
}
