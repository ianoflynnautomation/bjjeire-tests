// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import { SEEDED_ACCOUNT_SHOPPER, SEEDED_ORDER_SHOPPER, SEEDED_PRODUCT_RASHGUARD } from './seeded';
import { featureSwitchedOnGiven } from '@api/support';
import { faker } from '@faker-js/faker';
import { squash } from '@squash/annotations';

test.use(accountsTestConfig);

// Orders placed while signed in, merch only: no competitions tag on this describe (see the spec's Constraints). The
// seeded shopper is read-only here, so these tests take `shopperSession`, never the deleting `account` fixture.
test.describe('Accounts Orders UI acceptance', { tag: ['@accounts', '@ui', '@desktop', '@squash'] }, () => {
  // Merch only: these tests read the `Merch` flag and no other, so they hold nothing for a stack without competitions.
  const givenMerchSwitchedOn = featureSwitchedOnGiven('Merch');

  test(
    'account holder should see their name and account email filled in at checkout',
    {
      tag: ['@acceptance', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ shopperSession, accountSignInPage, accountCheckoutPage }) => {
      await test.step('Given an account holder signed in as `shopper@acceptance.bjjeire.test`', async () => {
        givenMerchSwitchedOn();
        await accountSignInPage.startSignedIn(shopperSession);
      });

      await test.step('And a seeded product in their basket', async () => {
        await accountCheckoutPage.addToBasket(SEEDED_PRODUCT_RASHGUARD.slug, SEEDED_PRODUCT_RASHGUARD.inStockSize);
      });

      await test.step('When the account holder opens checkout', async () => {
        await accountCheckoutPage.goTo();
      });

      await test.step("Then the name shows their account's name", async () => {
        await accountCheckoutPage.expectName(`${SEEDED_ACCOUNT_SHOPPER.firstName} ${SEEDED_ACCOUNT_SHOPPER.lastName}`);
      });

      await test.step("And the email shows their account's email and cannot be edited", async () => {
        await accountCheckoutPage.expectEmailLocked(SEEDED_ACCOUNT_SHOPPER.email);
      });

      await test.step('And checkout says the order will be kept in their account', async () => {
        await accountCheckoutPage.expectKeptInAccount();
      });
    },
  );

  test(
    'account holder should see their order listed with its number, date, items, total and status',
    {
      tag: ['@acceptance', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ shopperSession, accountSignInPage, accountOrdersPage }) => {
      const [line] = SEEDED_ORDER_SHOPPER.lines;

      await test.step('Given an account holder signed in as `shopper@acceptance.bjjeire.test`', async () => {
        givenMerchSwitchedOn();
        await accountSignInPage.startSignedIn(shopperSession);
      });

      await test.step('When the account holder opens Orders in their account', async () => {
        await accountOrdersPage.goTo();
      });

      await test.step('Then order `BJE-20260121-ACCNT1` is listed', async () => {
        await accountOrdersPage.expectOrderListed(SEEDED_ORDER_SHOPPER.number);
      });

      await test.step('And it shows its date, "Harp Rashguard, Size M × 1", €51.50 and "Confirmed"', async () => {
        await accountOrdersPage.expectOrderShows({
          number: SEEDED_ORDER_SHOPPER.number,
          placedOn: SEEDED_ORDER_SHOPPER.placedOn,
          itemsText: `${line.productName}, Size ${line.sizeId} × ${line.quantity}`,
          total: SEEDED_ORDER_SHOPPER.totalText,
          status: 'Confirmed',
        });
      });

      await test.step('And it offers no return to payment', async () => {
        await accountOrdersPage.expectNoReturnToPayment(SEEDED_ORDER_SHOPPER.number);
      });
    },
  );

  test(
    "account holder should see a linked order's items, amounts, delivery details and status",
    {
      tag: ['@acceptance', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ shopperSession, accountSignInPage, accountOrdersPage, accountOrderPage }) => {
      const [line] = SEEDED_ORDER_SHOPPER.lines;

      await test.step('Given an account holder signed in as `shopper@acceptance.bjjeire.test`', async () => {
        givenMerchSwitchedOn();
        await accountSignInPage.startSignedIn(shopperSession);
      });

      await test.step('When the account holder opens order `BJE-20260121-ACCNT1` from Orders', async () => {
        await accountOrdersPage.goTo();
        await accountOrdersPage.openOrder(SEEDED_ORDER_SHOPPER.number);
      });

      await test.step('Then the order shows "Confirmed"', async () => {
        await accountOrderPage.expectStatus('Confirmed');
      });

      await test.step('And it lists the rashguard in size M with its price', async () => {
        await accountOrderPage.expectLine(
          `${line.productName}, Size ${line.sizeId} × ${line.quantity}`,
          SEEDED_ORDER_SHOPPER.unitPriceText,
        );
      });

      await test.step('And it shows €45.00 items, €6.50 delivery and €51.50 paid', async () => {
        await accountOrderPage.expectItemsTotal(SEEDED_ORDER_SHOPPER.itemsText);
        await accountOrderPage.expectDelivery(SEEDED_ORDER_SHOPPER.deliveryText);
        await accountOrderPage.expectPaid(SEEDED_ORDER_SHOPPER.totalText);
      });

      await test.step('And it shows the delivery address', async () => {
        await accountOrderPage.expectAddress(SEEDED_ORDER_SHOPPER.addressLines);
      });
    },
  );

  test.describe('with a signed-out visitor', () => {
    // True by construction: no stored sign-in, so the page holds no account whatever the environment.
    test.use({ storageState: { cookies: [], origins: [] } });

    test(
      'visitor should be told a checkout was not found and see no order details when Stripe returns with an unknown session',
      {
        tag: ['@acceptance', '@merch-on'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ accountCheckoutCompletePage }) => {
        // Made up per run, so it can never be a real Stripe session.
        const unknownSession = `cs_test_${faker.string.alphanumeric({ length: 40 })}`;

        await test.step('Given the merch shop is switched on', () => {
          // The return page calls the API for the session, which refuses it with merch off: read the real flag.
          givenMerchSwitchedOn();
        });

        await test.step('When a visitor opens the return page with a checkout session that does not exist', async () => {
          await accountCheckoutCompletePage.goToSession(unknownSession);
        });

        await test.step('Then the page says it could not find this checkout and that a receipt is on its way if they paid', async () => {
          await accountCheckoutCompletePage.expectCheckoutNotFound();
        });

        await test.step('And it shows no order details', async () => {
          await accountCheckoutCompletePage.expectNoOrderDetails();
        });
      },
    );
  });
});
