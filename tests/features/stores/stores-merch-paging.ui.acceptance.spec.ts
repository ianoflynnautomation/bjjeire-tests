// spec: specs/features/shop.md
// seed: tests/agents/seed.spec.ts
import { test, merchTestConfig } from './fixtures';
import { merchSwitchedOnGiven } from './merch-switched-on-ui';
import { SEEDED_PRODUCTS_BY_CATALOGUE_ORDER } from './seeded';
import { squash } from '@squash/annotations';

test.use(merchTestConfig);

test.describe(
  'Stores UI acceptance: merch with a paged directory',
  { tag: ['@stores', '@ui', '@desktop', '@merch-on', '@squash'] },
  () => {
    const givenSwitchedOn = merchSwitchedOnGiven();

    test(
      'visitor should keep seeing the merch while paging the store directory',
      {
        tag: ['@acceptance'],
        annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
      },
      async ({ storesPage }) => {
        await test.step('Given merch is switched on and the directory has more than one page (setup)', async () => {
          givenSwitchedOn();
          await storesPage.goTo();
          await storesPage.expectPageCountAbove(1);
        });

        await test.step('When a visitor goes to the next page of the directory', async () => {
          await storesPage.goToNextPageAndReadCardNames();
        });

        await test.step('Then the merch section still shows the seeded products above the directory', async () => {
          await storesPage.expectMerchSectionAboveSearch();
          await storesPage.expectMerchOrder(SEEDED_PRODUCTS_BY_CATALOGUE_ORDER.map(product => product.name));
        });
      },
    );
  },
);
