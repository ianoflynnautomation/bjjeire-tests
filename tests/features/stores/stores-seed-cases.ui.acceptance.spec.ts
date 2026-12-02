// spec: specs/features/shop.md
// seed: tests/agents/seed.spec.ts
import { test, storesTestConfig } from './fixtures';
import {
  SEEDED_STORE_BURREN_MATS,
  SEEDED_STORE_CELTIC_GRAPPLING_SUPPLY,
  SEEDED_STORE_FASTNET_GRAPPLING_CO,
  SEEDED_STORE_YOUGHAL_GI_WORKS,
} from './seeded';
import { squash } from '@squash/annotations';

test.use(storesTestConfig);

test.describe('Stores UI acceptance: directory seed cases', { tag: ['@stores', '@ui', '@desktop', '@squash'] }, () => {
  test(
    'visitor should see a store with no description or logo as a card with its name and website link',
    {
      tag: '@acceptance',
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ storesPage }) => {
      const { name, websiteUrl } = SEEDED_STORE_BURREN_MATS;

      await test.step('When a visitor opens Shop', async () => {
        await storesPage.goTo();
      });

      await test.step("And the visitor searches for the seeded store's name", async () => {
        await storesPage.searchFor(name);
      });

      await test.step('Then one card is shown, named as the seeded store', async () => {
        await storesPage.expectOnlyCardNamed(name);
      });

      await test.step("And it links to the store's website", async () => {
        await storesPage.expectCardWebsiteLink(name, websiteUrl);
      });

      await test.step('And it shows no description', async () => {
        await storesPage.expectCardWithoutDescription(name);
      });

      await test.step('And it shows the logo fallback in place of a logo image', async () => {
        await storesPage.expectCardLogoFallback(name);
      });
    },
  );

  test(
    "visitor should see a store's logo on its card when the store has one",
    {
      tag: '@acceptance',
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ storesPage }) => {
      const { name, logoUrl } = SEEDED_STORE_CELTIC_GRAPPLING_SUPPLY;

      await test.step('When a visitor opens Shop', async () => {
        await storesPage.goTo();
      });

      await test.step("And the visitor searches for the seeded store's name", async () => {
        await storesPage.searchFor(name);
        await storesPage.expectResultCount(1);
      });

      await test.step('Then one card is shown, named as the seeded store', async () => {
        await storesPage.expectOnlyCardNamed(name);
      });

      await test.step("And it shows the store's logo, loaded from the seeded address", async () => {
        await storesPage.expectCardLogo(name, logoUrl ?? '');
      });

      await test.step('And it shows no logo fallback', async () => {
        await storesPage.expectCardWithoutLogoFallback(name);
      });
    },
  );

  test(
    'visitor should see no match when searching for an unpublished store by its exact name',
    {
      tag: '@acceptance',
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ storesPage }) => {
      await test.step('When a visitor opens Shop', async () => {
        await storesPage.goTo();
      });

      await test.step('And the visitor searches for the published seed store and sees it listed', async () => {
        await storesPage.searchFor(SEEDED_STORE_BURREN_MATS.name);
        await storesPage.expectResultCount(1);
      });

      await test.step("And the visitor searches for the unpublished store's exact name", async () => {
        await storesPage.searchFor(SEEDED_STORE_FASTNET_GRAPPLING_CO.name);
      });

      await test.step('Then the no-match message is shown', async () => {
        await storesPage.expectNoResultsMessage();
      });

      await test.step('And no store is listed', async () => {
        await storesPage.expectResultCount(0);
      });
    },
  );

  test(
    'visitor should see the store list after retrying when stores failed to load',
    {
      tag: '@acceptance',
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ mockServerErrorOnce, storesPage }) => {
      await test.step('Given the store service is briefly unavailable', async () => {
        await mockServerErrorOnce();
      });

      await test.step('When a visitor opens Shop', async () => {
        await storesPage.goTo();
      });

      await test.step('And the visitor retries the request', async () => {
        await storesPage.retryAfterError();
      });

      await test.step('Then stores are listed', async () => {
        await storesPage.expectListNotEmpty();
      });

      await test.step('And no error message is shown', async () => {
        await storesPage.expectNoErrorAlert();
      });
    },
  );

  test(
    'visitor should find the store that sorts last on the last page of the directory',
    {
      tag: '@acceptance',
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ storesPage }) => {
      await test.step('Given the directory has more stores than one page holds (setup)', async () => {
        // The directory holds more stores than one page. Nothing to arrange.
      });

      await test.step('When a visitor opens Shop and goes to the last page of the directory', async () => {
        await storesPage.goTo();
        await storesPage.goToLastPage();
      });

      await test.step('Then the page count shows more than one page', async () => {
        await storesPage.expectPageCountAbove(1);
      });

      await test.step('And Youghal Gi Works is listed on the last page', async () => {
        await storesPage.expectCardOnLastPageAfterFirst(SEEDED_STORE_YOUGHAL_GI_WORKS.name);
      });

      await test.step('And Youghal Gi Works is not listed on the first page', async () => {
        await storesPage.goToFirstPage();
        await storesPage.expectListNotEmpty();
        await storesPage.expectCardAbsent(SEEDED_STORE_YOUGHAL_GI_WORKS.name);
      });
    },
  );

  test(
    'visitor should stay on the same page of stores after reloading',
    {
      tag: '@acceptance',
      annotation: squash({ weight: 'medium', status: 'work in progress', nature: 'functional', type: 'regression' }),
    },
    async ({ storesPage }) => {
      let namesBeforeReload: string[] = [];

      await test.step('Given the directory has more than one page (setup)', async () => {
        await storesPage.goTo();
        await storesPage.expectPageCountAbove(1);
      });

      await test.step('When a visitor goes to the second page of the directory', async () => {
        namesBeforeReload = await storesPage.goToNextPageAndReadCardNames();
      });

      await test.step('And reloads the page', async () => {
        await storesPage.reload();
      });

      await test.step('Then the address still names page 2', async () => {
        await storesPage.expectPageNumberInAddress(2);
      });

      await test.step('And the same stores are shown as before the reload', async () => {
        await storesPage.expectCardNames(namesBeforeReload);
      });
    },
  );
});
