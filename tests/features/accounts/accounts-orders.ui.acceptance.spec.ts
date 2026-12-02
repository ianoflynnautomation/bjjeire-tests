// spec: specs/features/accounts.md
// seed: tests/agents/seed.spec.ts
import { test, accountsTestConfig } from './fixtures';
import {
  SEEDED_ACCOUNT_SHOPPER,
  SEEDED_ORDER_DISPATCHED,
  SEEDED_ORDER_SHOPPER,
  SEEDED_PRODUCT_RASHGUARD,
} from './seeded';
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

  test(
    "account holder should be told an order is not in their account and offered another sign-in when opening another email's order link",
    {
      tag: ['@acceptance', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ namedAccount, accountSignInPage, accountOrderPage }) => {
      await test.step('Given an account holder signed in with a new email that has no orders', async () => {
        givenMerchSwitchedOn();
        await accountSignInPage.startSignedIn(namedAccount.session);
      });

      await test.step('When they open the order link of `BJE-20260121-ACCNT1`', async () => {
        await accountOrderPage.goToNotInAccount(SEEDED_ORDER_SHOPPER.id);
      });

      await test.step('Then the page says the order is not in this account', async () => {
        await accountOrderPage.expectNotInThisAccount();
      });

      await test.step('And it names the email they are signed in with', async () => {
        await accountOrderPage.expectNamesEmail(namedAccount.email);
      });

      await test.step('And it shows no number, item, total or address of the order', async () => {
        await accountOrderPage.expectNoOrderDetailsBesideMessage();
      });

      await test.step('And it offers "Sign in with another email"', async () => {
        await accountOrderPage.expectOffersAnotherEmail();
      });
    },
  );

  test(
    'account holder should be asked to sign in again on the same order address when choosing to sign in with another email',
    {
      tag: ['@acceptance', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ namedAccount, accountSignInPage, accountOrderPage }) => {
      await test.step('Given an account holder signed in with a new email that has no orders', async () => {
        givenMerchSwitchedOn();
        await accountSignInPage.startSignedIn(namedAccount.session);
      });

      await test.step('And they have opened the order link of `BJE-20260121-ACCNT1` and been told it is not in their account', async () => {
        await accountOrderPage.goToNotInAccount(SEEDED_ORDER_SHOPPER.id);
      });

      await test.step('When they choose "Sign in with another email"', async () => {
        await accountOrderPage.chooseAnotherEmail();
      });

      await test.step('And they open the order link of `BJE-20260121-ACCNT1` again', async () => {
        await accountOrderPage.reopen(SEEDED_ORDER_SHOPPER.id);
      });

      await test.step('Then the sign-in is shown', async () => {
        await accountSignInPage.expectAskedToSignIn();
      });

      await test.step("And they are on the order's own address", async () => {
        await accountOrderPage.expectOnOrderAddress(SEEDED_ORDER_SHOPPER.id);
      });
    },
  );

  test.describe('with a signed-out visitor', () => {
    // True by construction: no stored sign-in, so the page holds no account whatever the environment.
    test.use({ storageState: { cookies: [], origins: [] } });

    test(
      'account holder should see their order after signing in from its order link',
      {
        tag: ['@acceptance', '@merch-on', '@local-sign-in'],
        annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ guardedShopper, accountSignInPage, accountOrderPage }) => {
        await test.step('Given a visitor who is not signed in', () => {
          // The guard aborts any save or delete of the seeded shopper and any order POST, and fails in teardown.
          givenMerchSwitchedOn();
        });

        await test.step('When they open the order link of `BJE-20260121-ACCNT1`', async () => {
          await accountOrderPage.goToSignedOut(SEEDED_ORDER_SHOPPER.id);
        });

        await test.step('And they sign in as `shopper@acceptance.bjjeire.test` from that page', async () => {
          await accountSignInPage.signInWithEmail(guardedShopper);
          await accountSignInPage.waitUntilSignedIn();
        });

        await test.step("Then they are on the order's own address", async () => {
          await accountOrderPage.expectOnOrderAddress(SEEDED_ORDER_SHOPPER.id);
        });

        await test.step('And order `BJE-20260121-ACCNT1` shows', async () => {
          await accountOrderPage.expectNumber(SEEDED_ORDER_SHOPPER.number);
        });

        await test.step('And the order reads "Confirmed"', async () => {
          await accountOrderPage.expectStatus('Confirmed');
        });
      },
    );

    test(
      'visitor should be asked to sign in and see no order details when opening an order link signed out',
      {
        tag: ['@acceptance', '@merch-on', '@local-sign-in'],
        annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ accountSignInPage, accountOrderPage }) => {
        await test.step('Given a visitor who is not signed in', () => {
          givenMerchSwitchedOn();
        });

        await test.step('When they open the order link of `BJE-20260121-ACCNT1`', async () => {
          await accountOrderPage.goToSignedOut(SEEDED_ORDER_SHOPPER.id);
        });

        await test.step('Then the sign-in is shown', async () => {
          await accountSignInPage.expectAskedToSignIn();
        });

        await test.step('And no order number, item, total or address of the order is shown', async () => {
          await accountOrderPage.expectNoOrderDetailsBesideSignIn();
        });
      },
    );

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

  test(
    'account holder should see a dispatched order with its tracking reference',
    {
      tag: ['@acceptance', '@merch-on', '@local-sign-in'],
      annotation: squash({ weight: 'high', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ buyerSession, accountSignInPage, accountOrdersPage, accountOrderPage }) => {
      await test.step('Given an account holder signed in as `buyer@acceptance.bjjeire.test`', async () => {
        givenMerchSwitchedOn();
        await accountSignInPage.startSignedIn(buyerSession);
      });

      await test.step('When the account holder opens order `BJE-20261201-DSPTCH` from Orders in their account', async () => {
        await accountOrdersPage.goTo();
        await accountOrdersPage.openOrder(SEEDED_ORDER_DISPATCHED.number);
      });

      await test.step('Then it shows "On its way" and "Your order has been sent. Tracking reference: AN123456789IE."', async () => {
        await accountOrderPage.expectStatus('On its way');
        await accountOrderPage.expectMessage(
          `Your order has been sent. Tracking reference: ${SEEDED_ORDER_DISPATCHED.trackingReference}.`,
        );
      });

      await test.step('And both lines with their sizes and quantities, and €91.50', async () => {
        await accountOrderPage.expectLines(
          SEEDED_ORDER_DISPATCHED.lines.map(line => `${line.productName}, Size ${line.sizeId} × ${line.quantity}`),
        );
        await accountOrderPage.expectPaid(SEEDED_ORDER_DISPATCHED.totalText);
      });
    },
  );
});
