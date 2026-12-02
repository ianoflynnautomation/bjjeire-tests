// spec: specs/features/shop.md
// seed: tests/agents/seed.spec.ts
import { expect, test, merchTestConfig } from './fixtures';
import {
  SEEDED_PRODUCT_ARCHIVED_RASHGUARD,
  SEEDED_PRODUCT_FOUNDERS_T_SHIRT,
  SEEDED_PRODUCT_GRAPPLING_SHORTS,
  SEEDED_PRODUCT_WOMENS_HARP_RASHGUARD,
  SEEDED_ORDER_DISPATCHED,
  SEEDED_ORDER_PAID_LATE,
  SEEDED_ORDER_REFUND_FAILED,
  SEEDED_ORDER_REFUNDED,
} from './seeded';
import { SHOP_ADMIN } from '@ui/pages/stores/stores.constants';
import { squash } from '@squash/annotations';

/** Founders T-Shirt is seeded in S, M and L. */
const FOUNDERS_SIZE_COUNT = 3;

test.use(merchTestConfig);

test.describe(
  'Stores UI acceptance: shop admin orders',
  { tag: ['@stores', '@ui', '@desktop', '@merch-on', '@squash'] },
  () => {
    test(
      'organiser should see a dispatched order with its tracking reference, and a refunded one, in the orders list',
      {
        tag: ['@acceptance', '@local-sign-in'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ shopAdminPage, organiser: _organiser }) => {
        let dispatched: Awaited<ReturnType<typeof shopAdminPage.readOrderRow>> | undefined;
        let refunded: typeof dispatched;

        await test.step('Given the organiser is signed in (setup)', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('When the organiser opens the Orders tab and shows only dispatched orders', async () => {
          await shopAdminPage.goToSignedIn();
          await shopAdminPage.openOrdersTab();
          await shopAdminPage.showOnlyOrdersWithStatus('Dispatched');
          // Read the row while this filter shows it: the next filter hides it.
          dispatched = await shopAdminPage.readOrderRow(SEEDED_ORDER_DISPATCHED.number);
        });

        await test.step('And then only refunded orders', async () => {
          await shopAdminPage.showOnlyOrdersWithStatus('Refunded');
          refunded = await shopAdminPage.readOrderRow(SEEDED_ORDER_REFUNDED.number);
        });

        await test.step('Then `DSPTCH` is listed as "Dispatched" with "Tracking: AN123456789IE"', () => {
          expect({ status: dispatched?.status, tracking: dispatched?.trackingNote }).toEqual({
            status: 'Dispatched',
            tracking: `Tracking: ${SEEDED_ORDER_DISPATCHED.trackingReference}`,
          });
        });

        await test.step('And `RFNDED` is listed as "Refunded" with "Refund completed"', () => {
          expect({ status: refunded?.status, refund: refunded?.refundNote }).toEqual({
            status: 'Refunded',
            refund: 'Refund completed',
          });
        });

        await test.step('And neither offers "Mark dispatched"', () => {
          expect([dispatched?.offersMarkDispatched, refunded?.offersMarkDispatched]).toEqual([false, false]);
        });
      },
    );

    test(
      'organiser should see a refund Stripe could not complete as "refund pending" and a late payment as "Paid late"',
      {
        tag: ['@acceptance', '@local-sign-in'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ shopAdminPage, organiser: _organiser }) => {
        let failed: Awaited<ReturnType<typeof shopAdminPage.readOrderRow>> | undefined;
        let late: typeof failed;
        let unsettledCount = 0;

        await test.step('Given the organiser is signed in (setup)', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step('When the organiser shows only orders whose refund is pending or failed', async () => {
          await shopAdminPage.goToSignedIn();
          await shopAdminPage.openOrdersTab();
          await shopAdminPage.showOnlyOrdersWithUnsettledRefund();
          failed = await shopAdminPage.readOrderRow(SEEDED_ORDER_REFUND_FAILED.number);
          late = await shopAdminPage.readOrderRow(SEEDED_ORDER_PAID_LATE.number);
        });

        await test.step('And the organiser opens the admin overview', async () => {
          // The list rows were captured above, because the overview leaves the list.
          await shopAdminPage.goToOverview();
        });

        await test.step('Then `RFFAIL` is listed as "Refunded" with "Refund pending: Stripe could not complete it", and offers "Retry refund"', () => {
          expect({ status: failed?.status, refund: failed?.refundNote, retry: failed?.offersRetryRefund }).toEqual({
            status: 'Refunded',
            refund: expect.stringContaining(SHOP_ADMIN.orders.refundFailedNote),
            retry: true,
          });
        });

        await test.step('And `LATEPD` is listed as "Paid late" with the same refund note', () => {
          expect({ status: late?.status, refund: late?.refundNote }).toEqual({
            status: SHOP_ADMIN.orders.paidLateStatus,
            refund: expect.stringContaining(SHOP_ADMIN.orders.refundFailedNote),
          });
        });

        await test.step('And the admin overview counts at least these two as refunds to settle', async () => {
          unsettledCount = await shopAdminPage.readOverviewUnsettledRefunds();
          expect(unsettledCount).toBeGreaterThanOrEqual(2);
        });
      },
    );

    test(
      'organiser should see seeded stock either side of the low-stock line, including hidden and draft products',
      {
        tag: ['@acceptance', '@local-sign-in'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ shopAdminPage, organiser: _organiser }) => {
        const { dashboard } = SHOP_ADMIN;
        const shorts = SEEDED_PRODUCT_GRAPPLING_SHORTS.name;

        await test.step('Given the organiser is signed in (setup)', () => {
          // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
        });

        await test.step("When the organiser opens the admin area's Dashboard tab", async () => {
          await shopAdminPage.goToSignedIn();
          await shopAdminPage.openDashboardTab();
        });

        await test.step('Then Grappling Shorts XL shows 6 and "In stock", and XXL 5 and "Low"', async () => {
          await shopAdminPage.expectStockRows([
            { product: shorts, size: 'XL', left: 6, status: dashboard.inStock },
            { product: shorts, size: 'XXL', left: 5, status: dashboard.low },
          ]);
        });

        await test.step('And every Founders T-Shirt size shows 0 and "Sold out"', async () => {
          await shopAdminPage.expectEverySizeStock(
            SEEDED_PRODUCT_FOUNDERS_T_SHIRT.name,
            FOUNDERS_SIZE_COUNT,
            0,
            dashboard.soldOut,
          );
        });

        await test.step("And Archived Rashguard and Women's Harp Rashguard are listed with their stock", async () => {
          await shopAdminPage.expectStockRows([
            { product: SEEDED_PRODUCT_ARCHIVED_RASHGUARD.name, size: 'M', left: 3 },
            { product: SEEDED_PRODUCT_WOMENS_HARP_RASHGUARD.name, size: 'XS', left: 5 },
            { product: SEEDED_PRODUCT_WOMENS_HARP_RASHGUARD.name, size: 'S', left: 5 },
          ]);
        });
      },
    );
  },
);
