import { expect, type Locator, type Page } from '@playwright/test';
import { expectNoDataState } from '../common/empty.page';
import { expectAddress, expectImageLoaded, gotoRoute } from '@ui/support';
import { TIMEOUTS } from '@shared/config/timeouts';
import { ListPage } from '../common/list-page';
import { getStoreCardData } from './stores.card.page';
import {
  MERCH_CARD_TEST_IDS,
  MERCH_SECTION,
  MERCH_OUT_OF_STOCK_COPY,
  NO_DATA_COPY,
  PRODUCTS_ROUTE,
  NO_SEARCH_RESULTS_COPY,
  SHOP_NAV,
  STORES_ROUTE,
  TEST_IDS,
  websiteLinkName,
} from './stores.constants';
import type { StoreCard } from './stores.types';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class StoresPage extends ListPage<StoreCard> {
  constructor(page: Page) {
    super(page, { route: '/shop', testIds: TEST_IDS, noDataCopy: NO_DATA_COPY, listApiRoute: STORES_ROUTE });
  }

  protected readCardData(card: Locator): Promise<StoreCard> {
    return getStoreCardData(card);
  }

  /** Open a retired Stores address and wait for the Shop header to mount after the redirect. */
  async goToOldAddress(address: string): Promise<void> {
    await gotoRoute(this.page, address, this.header);
  }

  /** The tab title is `title`. */
  async expectTabTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  async expectOnShopPage(): Promise<void> {
    await expectAddress(this.page, SHOP_NAV.path);
  }

  /** Exactly one card is listed and it is named `name`. */
  async expectOnlyCardNamed(name: string): Promise<void> {
    await this.expectResultCount(1);
    await expect(this.card(name).getByTestId(TEST_IDS.cardName)).toHaveText(name);
  }

  async expectCardWebsiteLink(name: string, url: string): Promise<void> {
    await expect(this.card(name).getByRole('link', { name: websiteLinkName(name) })).toHaveAttribute('href', url);
  }

  async expectCardWithoutDescription(name: string): Promise<void> {
    await expect(this.card(name)).toBeVisible();
    await expect(this.card(name).getByTestId(TEST_IDS.description)).toHaveCount(0);
  }

  /** The card shows the store's logo from `logoUrl`, loaded. */
  async expectCardLogo(name: string, logoUrl: string): Promise<void> {
    const logo = this.card(name).getByTestId(TEST_IDS.logo);
    await expect(logo).toHaveAttribute('src', new RegExp(`${escapeRegExp(logoUrl)}$`));
    await expectImageLoaded(logo);
  }

  async expectCardWithoutLogoFallback(name: string): Promise<void> {
    await expect(this.card(name)).toBeVisible();
    await expect(this.card(name).getByTestId(TEST_IDS.logoFallback)).toHaveCount(0);
  }

  /** The card shows the placeholder tile and no logo image. */
  async expectCardLogoFallback(name: string): Promise<void> {
    const card = this.card(name);
    await expect(card).toBeVisible();
    await expect(card.getByTestId(TEST_IDS.logoFallback)).toBeVisible();
    await expect(card.getByTestId(TEST_IDS.logo)).toHaveCount(0);
  }

  /**
   * Open Shop and wait until the catalogue request has been answered with `status`, so a later absence check follows a
   * real failed request, not one still in flight (or never made).
   */
  async goToAfterCatalogueAnswers(status: number): Promise<void> {
    const answered = this.page.waitForResponse(
      response => PRODUCTS_ROUTE.test(response.url()) && response.status() === status,
    );
    await this.goTo();
    await answered;
  }

  private get merchSection(): Locator {
    return this.page.getByTestId(MERCH_SECTION.testId);
  }

  async expectMerchSection(): Promise<void> {
    await expect(this.merchSection.getByRole('heading', { name: MERCH_SECTION.heading })).toBeVisible();
  }

  async expectNoMerchSection(): Promise<void> {
    await expect(this.merchSection).toHaveCount(0);
    await expect(this.page.getByRole('heading', { name: MERCH_SECTION.heading })).toHaveCount(0);
  }

  private merchCard(name: string): Locator {
    return this.merchSection.getByTestId(MERCH_CARD_TEST_IDS.card).filter({
      has: this.page.getByTestId(MERCH_CARD_TEST_IDS.name).getByText(name, { exact: true }),
    });
  }

  /** The merch section's heading sits above the directory search box. Waits for both to be visible. */
  async expectMerchSectionAboveSearch(): Promise<void> {
    const heading = this.merchSection.getByRole('heading', { name: MERCH_SECTION.heading });
    const search = this.page.getByTestId(this.ids.search);
    await expect(heading).toBeVisible();
    await expect(search).toBeVisible();
    await expect(async () => {
      const headingBox = await heading.boundingBox();
      const searchBox = await search.boundingBox();
      expect(headingBox, 'merch heading has a box').not.toBeNull();
      expect(searchBox, 'search box has a box').not.toBeNull();
      expect(headingBox?.y ?? Infinity).toBeLessThan(searchBox?.y ?? -Infinity);
    }).toPass({ timeout: TIMEOUTS.expect });
  }

  /** At least one directory store card is listed, and the first one starts below the bottom of the merch section. */
  async expectStoreDirectoryBelowMerch(): Promise<void> {
    const firstCard = this.listItems.first();
    await expect(this.merchSection).toBeVisible();
    await expect(firstCard).toBeVisible();
    await expect(async () => {
      const merchBox = await this.merchSection.boundingBox();
      const cardBox = await firstCard.boundingBox();
      expect(merchBox, 'merch section has a box').not.toBeNull();
      expect(cardBox, 'first store card has a box').not.toBeNull();
      expect(cardBox?.y ?? -Infinity).toBeGreaterThanOrEqual(
        (merchBox?.y ?? Infinity) + (merchBox?.height ?? Infinity),
      );
    }).toPass({ timeout: TIMEOUTS.expect });
  }

  /** The named products appear in the merch section in this order; other products may sit between them. */
  async expectMerchOrder(names: readonly string[]): Promise<void> {
    const cardNames = this.merchSection.getByTestId(MERCH_CARD_TEST_IDS.card).getByTestId(MERCH_CARD_TEST_IDS.name);
    await expect(async () => {
      const listed = await cardNames.allTextContents();
      expect(listed.filter(listedName => names.includes(listedName))).toEqual([...names]);
    }).toPass({ timeout: TIMEOUTS.expect });
  }

  async expectMerchCardPhotoLoaded(name: string): Promise<void> {
    await expectImageLoaded(this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.image));
  }

  async expectMerchCardName(name: string): Promise<void> {
    await expect(this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.name)).toHaveText(name);
  }

  async expectMerchCardKind(name: string, kind: string): Promise<void> {
    await expect(this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.kind)).toHaveText(kind);
  }

  async expectMerchCardPrice(name: string, price: string): Promise<void> {
    await expect(this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.price)).toHaveText(price);
  }

  async expectMerchCardOutOfStock(name: string): Promise<void> {
    await expect(this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.outOfStock)).toHaveText(MERCH_OUT_OF_STOCK_COPY);
  }

  /** Opens Shop, waits for the merch section, and checks no merch card carries this name. */
  async expectMerchCardAbsentOnShop(name: string): Promise<void> {
    await this.goTo();
    await this.expectMerchSection();
    await expect(this.merchCard(name)).toHaveCount(0);
  }

  async expectMerchCardNotOutOfStock(name: string): Promise<void> {
    await expect(this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.outOfStock)).toHaveCount(0);
    await expect(this.merchCard(name)).not.toContainText(MERCH_OUT_OF_STOCK_COPY);
  }

  /** The card's photo address (`/api/v1/product/photo/<hash>`), read before opening the product. */
  async merchCardPhotoSrc(name: string): Promise<string> {
    const image = this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.image);
    await expectImageLoaded(image);
    const src = await image.getAttribute('src');
    expect(src, `${name} card photo has an address`).toBeTruthy();
    return src ?? '';
  }

  async openMerchProduct(name: string): Promise<void> {
    await this.merchCard(name).getByTestId(MERCH_CARD_TEST_IDS.link).click();
  }

  async expectNoErrorAlert(): Promise<void> {
    await expect(this.page.getByRole('alert')).toHaveCount(0);
  }

  async expectCardListed(name: string): Promise<void> {
    await expect(this.card(name)).toBeVisible();
  }

  /** The store's card is listed, and the pager shows the last page, which is after the first. */
  async expectCardOnLastPageAfterFirst(name: string): Promise<void> {
    await this.expectCardListed(name);
    await this.expectOnLastPageAfterFirst();
  }

  async expectNoResultsMessage(): Promise<void> {
    await expectNoDataState(this.page, NO_SEARCH_RESULTS_COPY);
  }

  override async expectNoResults(): Promise<void> {
    await super.expectNoResults();
    await expectNoDataState(this.page, NO_SEARCH_RESULTS_COPY);
  }
}
