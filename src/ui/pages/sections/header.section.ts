import { expect, type Locator, type Page } from '@playwright/test';
import {
  ACCOUNT_ENTRY_PATTERN,
  ADMIN_NAV_LINK,
  ALWAYS_NAV_LINK,
  HEADER_BUTTON_NAMES,
  HEADER_TEST_IDS,
  RETIRED_NAME_ENTRY_PATTERN,
  THEME_SWITCH_LABELS,
  Theme,
} from './header.constants';

export class HeaderSection {
  constructor(private readonly page: Page) {}

  private get navigation(): Locator {
    return this.page.getByTestId(HEADER_TEST_IDS.navigation);
  }

  async openPage(name: string): Promise<void> {
    await this.navigation.getByRole('link', { name, exact: true }).click();
  }

  /** Opens the account from the header's account entry (shown while BJJ Éire competitions or merch is on). */
  async openAccount(): Promise<void> {
    await this.page.getByTestId(HEADER_TEST_IDS.accountLink).click();
  }

  /** Exactly one link or button in the navigation is named like an account control, and it is the account entry. */
  async expectOneAccountEntry(): Promise<void> {
    await expect(this.navigation).toBeVisible();
    await expect(this.navigation.getByRole('link', { name: ACCOUNT_ENTRY_PATTERN })).toHaveCount(1);
    await expect(this.navigation.getByRole('button', { name: ACCOUNT_ENTRY_PATTERN })).toHaveCount(0);
    await expect(this.page.getByTestId(HEADER_TEST_IDS.accountLink)).toHaveCount(1);
  }

  /** The desktop navigation offers a link named `name` that goes to `path`. */
  async expectPageLink(name: string, path: string): Promise<void> {
    await expect(this.navigation.getByRole('link', { name, exact: true })).toHaveAttribute('href', path);
  }

  async expectNoPageLink(name: string): Promise<void> {
    await expect(this.navigation).toBeVisible();
    await expect(this.navigation.getByRole('link', { name, exact: true })).toHaveCount(0);
  }

  /**
   * Whether the shown navigation offers the Admin link, read once for a later assertion. Asserts nothing: it waits
   * for the About link, which is always there, so an absent Admin link means the header has rendered without it, not
   * that it has not rendered yet.
   */
  async hasAdminLink(): Promise<boolean> {
    await this.navigation.getByRole('link', { name: ALWAYS_NAV_LINK.name, exact: true }).waitFor();
    return (await this.navigation.getByRole('link', { name: ADMIN_NAV_LINK.name, exact: true }).count()) > 0;
  }

  /** The navigation shows no Admin link. Waits for the About link first, so a header that has not rendered cannot pass. */
  async expectNoAdminLink(): Promise<void> {
    await expect(this.navigation.getByRole('link', { name: ALWAYS_NAV_LINK.name, exact: true })).toBeVisible();
    await expect(this.navigation.getByRole('link', { name: ADMIN_NAV_LINK.name, exact: true })).toHaveCount(0);
  }

  /** The navigation shows the Admin link, leading to `/admin`. */
  async expectAdminLink(): Promise<void> {
    await this.expectPageLink(ADMIN_NAV_LINK.name, ADMIN_NAV_LINK.path);
  }

  async expectVisible(): Promise<void> {
    await expect(this.navigation).toBeVisible();
    await expect(this.page.getByTestId(HEADER_TEST_IDS.logoLink)).toBeVisible();
  }

  /** The desktop page links are exactly `names`, in order. The logo and icon links sit outside this list. */
  async expectPageLinks(names: readonly string[]): Promise<void> {
    await expect(this.navigation).toBeVisible();
    await expect(this.page.getByTestId(HEADER_TEST_IDS.desktopLinks).getByRole('link')).toHaveText([...names]);
  }

  /** No link or button carries the retired name of BJJ Éire competitions. */
  async expectNoRetiredNameEntry(): Promise<void> {
    await expect(this.navigation).toBeVisible();
    await expect(this.navigation.getByRole('link', { name: RETIRED_NAME_ENTRY_PATTERN })).toHaveCount(0);
    await expect(this.navigation.getByRole('button', { name: RETIRED_NAME_ENTRY_PATTERN })).toHaveCount(0);
  }

  /** Closed world: the only buttons are the known ones, and no link is named like an account control. */
  async expectNoAccountEntry(): Promise<void> {
    await expect(this.navigation).toBeVisible();
    await expect(this.navigation.getByRole('link', { name: ACCOUNT_ENTRY_PATTERN })).toHaveCount(0);
    await expect(this.navigation.getByRole('button')).toHaveCount(2);
    await expect(this.navigation.getByRole('button', { name: HEADER_BUTTON_NAMES.themeToggle })).toHaveCount(1);
    await expect(this.navigation.getByRole('button', { name: HEADER_BUTTON_NAMES.support })).toHaveCount(1);
  }

  /** Whether the logo ends before the leftmost header control (link or button, not the open menu's) begins, right now. */
  private async logoIsClearOfControls(): Promise<boolean> {
    const logo = this.page.getByTestId(HEADER_TEST_IDS.logoLink);
    const logoBox = await logo.boundingBox();
    const controls = this.navigation.getByRole('link').or(this.navigation.getByRole('button'));
    const controlLefts = await controls.evaluateAll(
      (elements, [logoTestId, panelTestId]) =>
        elements.flatMap(element => {
          const { x, width } = element.getBoundingClientRect();
          const inPanel = element.closest(`[data-testid="${panelTestId}"]`) !== null;
          return width > 0 && !inPanel && element.getAttribute('data-testid') !== logoTestId ? [x] : [];
        }),
      [HEADER_TEST_IDS.logoLink, HEADER_TEST_IDS.mobilePanel],
    );
    return logoBox !== null && controlLefts.length > 0 && controlLefts.every(x => logoBox.x + logoBox.width <= x);
  }

  /** Polls until the logo is clear of the controls, so a header still laying out is not read too early. */
  async expectLogoClearOfControls(): Promise<void> {
    await expect.poll(() => this.logoIsClearOfControls()).toBe(true);
  }

  /** Opens the menu the navigation collapses into below desktop width. */
  async openMobileMenu(): Promise<void> {
    await this.page.getByTestId(HEADER_TEST_IDS.mobileToggle).click();
    await this.page.getByTestId(HEADER_TEST_IDS.mobilePanel).waitFor();
  }

  /** The open menu shows a link named `name` that goes to `path`. */
  async expectMenuLink(name: string, path: string): Promise<void> {
    const link = this.page.getByTestId(HEADER_TEST_IDS.mobilePanel).getByRole('link', { name, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', path);
  }

  /** Clicks the theme toggle; it only offers the next theme in the cycle. */
  async switchTheme(to: Theme): Promise<void> {
    await this.navigation.getByRole('button', { name: THEME_SWITCH_LABELS[to] }).click();
  }

  /** Competition mode is a dark variant, so it carries both the `dark` and `competition` classes. */
  async expectTheme(theme: Theme): Promise<void> {
    const root = this.page.locator('html');
    if (theme === Theme.Light) {
      await expect(root).not.toHaveClass(/\bdark\b/);
    } else {
      await expect(root).toHaveClass(/\bdark\b/);
    }
    if (theme === Theme.Competition) {
      await expect(root).toHaveClass(/\bcompetition\b/);
    } else {
      await expect(root).not.toHaveClass(/\bcompetition\b/);
    }
  }

  async clickSupportButton(): Promise<void> {
    await this.page.getByTestId(HEADER_TEST_IDS.supportButton).click();
    await expect(this.page.getByTestId(HEADER_TEST_IDS.supportModalContent)).toBeVisible();
  }
}
