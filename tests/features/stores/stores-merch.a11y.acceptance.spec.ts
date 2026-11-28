// spec: specs/features/shop.md
// seed: tests/agents/seed.spec.ts
import { test, merchTestConfig } from './fixtures';
import { merchSwitchedOnGiven } from './merch-switched-on-ui';
import { SEEDED_PRODUCT_HARP_RASHGUARD, SEEDED_RASHGUARD } from './seeded';
import { MERCH_SECTION } from '@ui/pages/stores/stores.constants';
import { expectNoWcagViolations } from '@ui/support';
import { squash } from '@squash/annotations';

test.use(merchTestConfig);

test.describe(
  'Stores merch accessibility acceptance',
  { tag: ['@stores', '@a11y', '@desktop', '@merch-on', '@squash'] },
  () => {
    const givenSwitchedOn = merchSwitchedOnGiven();

    test(
      'visitor should find no accessibility violations on the merch section when opening Shop with merch on',
      {
        tag: ['@acceptance'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'non functional',
          type: 'regression',
        }),
      },
      async ({ page, storesPage }) => {
        await test.step('Given the merch shop is switched on', () => {
          givenSwitchedOn();
        });

        await test.step('When a visitor opens Shop', async () => {
          await storesPage.goTo();
          // The merch card is on screen, so the scan sees the grid and its photo, not the loading state.
          await storesPage.expectMerchCardPhotoLoaded(SEEDED_RASHGUARD.name);
        });

        await test.step('Then the merch section shows no accessibility violations', async () => {
          await expectNoWcagViolations(page, MERCH_SECTION.selector);
        });
      },
    );

    test(
      "visitor should find no accessibility violations on the seeded rashguard's product page",
      {
        tag: ['@acceptance'],
        annotation: squash({
          weight: 'medium',
          status: 'work in progress',
          nature: 'non functional',
          type: 'regression',
        }),
      },
      async ({ page, productPage }) => {
        await test.step('Given the merch shop is switched on', () => {
          givenSwitchedOn();
        });

        await test.step("When a visitor opens the seeded rashguard's product page", async () => {
          await productPage.goToPublishedProduct(SEEDED_PRODUCT_HARP_RASHGUARD.slug);
          // The photo and size picker are shown, so the scan sees the size picker.
          await productPage.expectPhotoLoaded();
          await productPage.expectSizePickerVisible();
        });

        await test.step('Then the product page shows no accessibility violations', async () => {
          await expectNoWcagViolations(page);
        });
      },
    );
  },
);
