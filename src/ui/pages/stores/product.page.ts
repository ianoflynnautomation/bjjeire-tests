import { expect, type Locator, type Page } from '@playwright/test';
import { expectImageLoaded, gotoRoute } from '@ui/support';
import { PRODUCT_PAGE_TEST_IDS, productRoute } from './stores.constants';

/** A merch product page (`/shop/products/<slug>`), reached from a merch card. */
export class ProductPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(PRODUCT_PAGE_TEST_IDS.root);
  }

  /** The product page names the product, shows its kind, price and description. */
  async expectDetails(details: { name: string; kind: string; price: string; description: string }): Promise<void> {
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.name)).toHaveText(details.name);
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.kind)).toHaveText(details.kind);
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.price)).toHaveText(details.price);
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.description)).toHaveText(details.description);
  }

  /** The first photo has loaded. */
  async expectPhotoLoaded(): Promise<void> {
    await expectImageLoaded(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.photo).first());
  }

  /** The first photo is the one at this address (the card's photo on Shop). */
  async expectFirstPhotoSrc(src: string): Promise<void> {
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.photo).first()).toHaveAttribute('src', src);
  }

  /** Every size is listed, in order (a sold-out size is listed too, marked as such). */
  async expectSizes(sizes: readonly string[]): Promise<void> {
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.sizes).getByTestId(PRODUCT_PAGE_TEST_IDS.size)).toHaveText(
      sizes.map(size => new RegExp(`^${size}(Sold out)?$`)),
    );
  }

  /** Every size is listed, in order, and the first photo has loaded. */
  async expectSizesAndPhoto(sizes: readonly string[]): Promise<void> {
    await this.expectSizes(sizes);
    await this.expectPhotoLoaded();
  }

  /** The size picker is on screen (readiness only; the sizes themselves are not checked). */
  async expectSizePickerVisible(): Promise<void> {
    await expect(this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.sizes)).toBeVisible();
  }

  private sizeOption(name: string | RegExp): Locator {
    return this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.sizes).getByRole('radio', { name });
  }

  /** The size is marked sold out (named "<size>, sold out") and cannot be chosen. */
  async expectSizeSoldOut(size: string): Promise<void> {
    await expect(this.sizeOption(`${size}, sold out`)).toBeDisabled();
    await expect(
      this.root
        .getByTestId(PRODUCT_PAGE_TEST_IDS.sizes)
        .getByTestId(PRODUCT_PAGE_TEST_IDS.size)
        .filter({ hasText: new RegExp(`^${size}`) }),
    ).toHaveText(new RegExp(`^${size}Sold out$`));
  }

  async expectSizeChoosable(size: string): Promise<void> {
    await expect(this.sizeOption(new RegExp(`^${size}$`))).toBeEnabled();
  }

  /** Chooses an in-stock size (a sold-out size cannot be chosen). */
  async chooseSize(size: string): Promise<void> {
    await this.root
      .getByTestId(PRODUCT_PAGE_TEST_IDS.sizes)
      .getByTestId(PRODUCT_PAGE_TEST_IDS.size)
      .filter({ hasText: new RegExp(`^${size}$`) })
      .click();
  }

  /** Puts one of the chosen size in the basket. */
  async addToBasket(): Promise<void> {
    await this.root.getByTestId(PRODUCT_PAGE_TEST_IDS.addToBasket).click();
  }

  /** Opens a published product's address and waits for its page to mount. */
  async goToPublishedProduct(slug: string): Promise<void> {
    await gotoRoute(this.page, productRoute(slug), this.root);
  }

  async reload(): Promise<void> {
    await this.page.reload();
    await expect(this.root).toBeVisible();
  }
}
