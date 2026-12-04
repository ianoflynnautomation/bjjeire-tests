import { expect, type Locator, type Page } from '@playwright/test';
import { escapeRegExp, goBackToPreviousPage, gotoAppShell } from '@ui/support';
import {
  ABOUT,
  COMPETITIONS,
  DIRECTORY_CLOSED,
  DIRECTORY_CLOSED_TEST_IDS,
  PLATFORM_COMPETITION_COPY,
  PLATFORM_SECTION_HEADINGS,
  RETIRED_DIRECTORY_PATHS,
  PLATFORM_PROFILE,
  PLATFORM_PROFILE_COPY,
  PLATFORM_PROFILE_TEST_IDS,
  SHOP,
  PLATFORM_SIGN_UP_TEST_IDS,
  PLATFORM_TEST_IDS,
} from './platform.constants';
import { expectNoError } from '../common/error.page';
import { LOCAL_ACCOUNT_SESSION_KEY, seedLocalSession } from '@ui/support/local-session';

export class PlatformPage {
  constructor(private readonly page: Page) {}

  private get headerLinks(): Locator {
    return this.page.getByTestId(PLATFORM_TEST_IDS.desktopLinks).getByRole('link');
  }

  private get footer(): Locator {
    return this.page.getByRole('contentinfo');
  }

  /** Opens the home address and waits for the app shell, whichever live page the address lands on. */
  async openHome(): Promise<void> {
    await gotoAppShell(this.page, '/');
  }

  /** The header's page links are exactly `names`, in order. */
  async expectHeaderLinks(names: readonly string[]): Promise<void> {
    await expect(this.headerLinks).toHaveText([...names]);
  }

  /** The header offers no link named any of `names`. Waits for the header's links first, so an unrendered header fails. */
  async expectHeaderWithoutLinks(names: readonly string[]): Promise<void> {
    await expect(this.headerLinks.first()).toBeVisible();
    for (const name of names) {
      await expect(this.headerLinks.filter({ hasText: new RegExp(`^${name}$`) })).toHaveCount(0);
    }
  }

  /** The footer quick links offer no link named any of `names`, and none to a directory address. Waits for the footer's links first. */
  async expectFooterWithoutLinks(names: readonly string[]): Promise<void> {
    const links = this.footer.getByRole('link');
    await expect(links.first()).toBeVisible();
    for (const name of names) {
      await expect(this.footer.getByRole('link', { name, exact: true })).toHaveCount(0);
    }
    await this.expectNoDirectoryLinksIn(this.footer);
  }

  /** The header links to no directory address. Waits for the header's links first. */
  async expectHeaderWithoutDirectoryLinks(): Promise<void> {
    await expect(this.headerLinks.first()).toBeVisible();
    await this.expectNoDirectoryLinksIn(this.page.getByTestId(PLATFORM_TEST_IDS.navigation));
  }

  private async expectNoDirectoryLinksIn(area: Locator): Promise<void> {
    for (const path of RETIRED_DIRECTORY_PATHS) {
      await expect(area.locator(`a[href^="${path}"]`), `links to ${path}`).toHaveCount(0);
    }
  }

  private get main(): Locator {
    return this.page.getByRole('main');
  }

  /** The main area has no text input of any kind: no search box, whatever its input type. */
  private get textInputsInMain(): Locator {
    return this.main.getByRole('searchbox').or(this.main.getByRole('textbox')).or(this.main.getByRole('combobox'));
  }

  /** The page's main area offers exactly one section, `heading`, with one list: no second (directory) list below it. */
  private async expectOnlySection(heading: string): Promise<void> {
    await expect(this.main.getByRole('heading', { level: 2 })).toHaveText([heading]);
    await expect(this.main.getByRole('list')).toHaveCount(1);
  }

  /** No link in the page's main area leaves the app or goes to a directory address. */
  private async expectNoExternalOrDirectoryLinksInMain(): Promise<void> {
    await expect(this.main.getByRole('link').first()).toBeVisible();
    await expect(this.main.locator('a[href^="http"], a[href^="//"]'), 'links to another site').toHaveCount(0);
    await this.expectNoDirectoryLinksIn(this.main);
  }

  /** Opens Competitions and waits for the BJJ Éire competitions section, the page's only list. */
  async openCompetitions(): Promise<void> {
    await gotoAppShell(this.page, '/competitions');
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.featuredSection)).toBeVisible();
  }

  /** The BJJ Éire competition cards are exactly `names`, in order, and the page lists nothing else. */
  async expectCompetitionNames(names: readonly string[]): Promise<void> {
    const cards = this.page.getByTestId(PLATFORM_TEST_IDS.featuredCard);
    await expect(cards.getByRole('heading', { level: 3 })).toHaveText([...names]);
    await this.expectOnlySection(PLATFORM_SECTION_HEADINGS.competitions);
    await expect(this.main.getByRole('article')).toHaveCount(names.length);
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.directoryListItem)).toHaveCount(0);
  }

  /** The page's main area has no search box: no test id, no search box, no text input of any type. */
  async expectNoSearchBox(): Promise<void> {
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.competitionsSearch)).toHaveCount(0);
    await expect(this.textInputsInMain).toHaveCount(0);
  }

  /** No link in the page's main area leaves the app, and the old directory list is gone. */
  async expectNoExternalCardLinks(): Promise<void> {
    await this.expectNoExternalOrDirectoryLinksInMain();
  }

  /** Opens Shop and waits for the merch section, the page's only list. */
  async openShop(): Promise<void> {
    await gotoAppShell(this.page, SHOP.route);
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.merchSection)).toBeVisible();
  }

  /** Opens an old Shop search link and waits for the merch section the page settles on. */
  async openShopWithOldSearch(): Promise<void> {
    await gotoAppShell(this.page, SHOP.oldSearchRoute);
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.merchSection)).toBeVisible();
  }

  /** Every named product has a merch card; the environment may hold more, and order is not asserted. */
  async expectMerchProducts(names: readonly string[]): Promise<void> {
    const cardNames = this.page
      .getByTestId(PLATFORM_TEST_IDS.merchSection)
      .getByTestId(PLATFORM_TEST_IDS.merchCardName);
    await expect(cardNames.first()).toBeVisible();
    for (const name of names) {
      await expect(cardNames.getByText(name, { exact: true })).toHaveCount(1);
    }
  }

  /** Shop's main area holds only the merch section: no store card, no store link, no second list. */
  async expectNoStoreCards(): Promise<void> {
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.storeCard)).toHaveCount(0);
    await this.expectOnlySection(PLATFORM_SECTION_HEADINGS.shop);
    await this.expectNoExternalOrDirectoryLinksInMain();
  }

  async expectNoStoresSearchBox(): Promise<void> {
    await expect(this.page.getByTestId(PLATFORM_TEST_IDS.storesSearch)).toHaveCount(0);
    await expect(this.textInputsInMain).toHaveCount(0);
  }

  /** The address is exactly `route` on this site, whichever live page the home address redirected to. */
  async expectAddress(route: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`^https?://[^/]+${escapeRegExp(route)}$`));
  }

  /** The page's main heading reads `name`. */
  async expectMainHeading(name: string): Promise<void> {
    await expect(this.page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
  }

  /** Opens the pages already signed in: seeds the SPA's local session before it loads. Call it before navigating. */
  async startSignedIn(session: Readonly<{ accessToken: string; expiresAt: string }>): Promise<void> {
    await seedLocalSession(this.page, LOCAL_ACCOUNT_SESSION_KEY, session);
  }

  /** Chooses the featured competition named `name` from its card on Competitions. */
  async chooseCompetition(name: string): Promise<void> {
    await this.page
      .getByTestId(PLATFORM_TEST_IDS.featuredCard)
      .getByRole('link', { name: `${PLATFORM_COMPETITION_COPY.viewLinkPrefix}${name}`, exact: true })
      .click();
  }

  /** Chooses "Sign up" on the competition's page. Only navigates; no test submits the sign-up. */
  async chooseSignUp(): Promise<void> {
    await this.page.getByTestId(PLATFORM_SIGN_UP_TEST_IDS.competitionSignUpLink).click();
  }

  /** The sign-up page is for `name` and offers exactly `divisions`. */
  async expectSignUpWithDivisions(name: string, divisions: readonly string[]): Promise<void> {
    await expect(this.page.getByTestId(PLATFORM_SIGN_UP_TEST_IDS.signUpHeading)).toHaveText(
      `${PLATFORM_COMPETITION_COPY.signUpHeadingPrefix} ${name}`,
    );
    await expect(this.page.getByTestId(PLATFORM_SIGN_UP_TEST_IDS.signUpDivisionOption)).toHaveText([...divisions]);
  }

  /** Opens an old directory address and waits for the closure page it redirects to. */
  async openOldDirectoryAddress(address: string): Promise<void> {
    await gotoAppShell(this.page, address);
    await expect(this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.page)).toBeVisible();
  }

  /** Opens About and waits for its main heading. */
  async openAbout(): Promise<void> {
    await gotoAppShell(this.page, ABOUT.route);
    await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
  }

  /** The closure page links to Competitions and to Shop. */
  async expectClosureLinksToCompetitionsAndShop(): Promise<void> {
    const competitions = this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.competitionsLink);
    const shop = this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.shopLink);
    await expect(competitions).toBeVisible();
    await expect(competitions).toHaveAttribute('href', COMPETITIONS.route);
    await expect(shop).toBeVisible();
    await expect(shop).toHaveAttribute('href', SHOP.route);
  }

  /** The closure page's heading and both links are visible and lie within the viewport's width. */
  async expectClosureHeadingAndLinksWithinScreen(): Promise<void> {
    const viewportWidth = this.page.viewportSize()?.width ?? 0;
    const heading = this.page.getByRole('heading', { level: 1, name: DIRECTORY_CLOSED.heading, exact: true });
    for (const target of [heading, ...this.closureLinks]) {
      await expect(target).toBeVisible();
      const { x, width } = await this.boxOf(target);
      expect(x, 'element starts inside the screen').toBeGreaterThanOrEqual(0);
      expect(x + width, 'element ends inside the screen').toBeLessThanOrEqual(viewportWidth);
    }
  }

  /** Each closure link is at least `minimum` CSS pixels tall; every link is checked, so each short one is reported. */
  async expectClosureLinksAtLeastTall(minimum: number): Promise<void> {
    for (const link of this.closureLinks) {
      await expect(link).toBeVisible();
      const { height } = await this.boxOf(link);
      expect
        .soft(height, `closure link "${(await link.textContent())?.trim() ?? ''}" height`)
        .toBeGreaterThanOrEqual(minimum);
    }
  }

  private async boxOf(target: Locator): Promise<{ x: number; width: number; height: number }> {
    const box = await target.boundingBox();
    if (box === null) throw new Error('the closure page element has no box');
    return box;
  }

  private get closureLinks(): Locator[] {
    return [
      this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.competitionsLink),
      this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.shopLink),
    ];
  }

  /** Chooses the closure page's Competitions link. */
  async chooseClosureCompetitionsLink(): Promise<void> {
    await this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.competitionsLink).click();
  }

  /** Chooses the closure page's Shop link. */
  async chooseClosureShopLink(): Promise<void> {
    await this.page.getByTestId(DIRECTORY_CLOSED_TEST_IDS.shopLink).click();
  }

  /** Steps back one history entry, waiting only for the document. */
  async goBack(): Promise<void> {
    await goBackToPreviousPage(this.page);
  }

  async expectNoErrorPage(): Promise<void> {
    await expectNoError(this.page);
  }

  private get profile(): Locator {
    return this.page.getByTestId(PLATFORM_PROFILE_TEST_IDS.root);
  }

  private get academyName(): Locator {
    return this.profile.getByLabel(PLATFORM_PROFILE_COPY.academyName, { exact: true });
  }

  /** Opens the signed-in account's profile and waits for its saved details. */
  async openProfile(): Promise<void> {
    await gotoAppShell(this.page, PLATFORM_PROFILE.route);
    await this.profile.getByRole('heading', { name: PLATFORM_PROFILE_COPY.heading }).waitFor();
  }

  /** Says the account holder trains at an academy and types the first letters of its name. */
  async typeAcademyLetters(letters: string): Promise<void> {
    await this.profile.getByLabel(PLATFORM_PROFILE_COPY.academyTyped).check();
    await this.academyName.fill(letters);
  }

  /** Says the account holder trains at an academy and types its full name. */
  async typeAcademyName(name: string): Promise<void> {
    await this.typeAcademyLetters(name);
  }

  /** The academy choice is only "I train at an academy" or "No academy": no gym combobox, list or select. */
  async expectOnlyTypedOrNoAcademyChoices(): Promise<void> {
    const area = this.profile.getByRole('group', { name: PLATFORM_PROFILE_COPY.academy, exact: true });
    const radios = area.getByRole('radio');
    await expect(radios).toHaveCount(PLATFORM_PROFILE_COPY.academyChoices.length);
    await expect(radios.first()).toBeVisible();
    for (const [index, name] of PLATFORM_PROFILE_COPY.academyChoices.entries()) {
      await expect(radios.nth(index)).toHaveAccessibleName(name);
    }
    await expect(area.getByRole('combobox').or(area.getByRole('listbox')).or(area.locator('select'))).toHaveCount(0);
  }

  /** The academy name field holds `name`, as filled in by choosing a suggestion. */
  async expectAcademyFieldHolds(name: string): Promise<void> {
    await expect(this.academyName).toHaveValue(name);
  }

  async chooseAcademySuggestion(name: string): Promise<void> {
    await this.profile.getByTestId(PLATFORM_PROFILE_TEST_IDS.academyOption).getByText(name, { exact: true }).click();
  }

  /** Saves the profile and waits for its "Saved" notice, so a reload reads the stored record. */
  async saveProfile(): Promise<void> {
    await this.profile.getByTestId(PLATFORM_PROFILE_TEST_IDS.submit).click();
    await this.profile.getByTestId(PLATFORM_PROFILE_TEST_IDS.formNotice).waitFor();
  }

  async reloadProfile(): Promise<void> {
    await this.page.reload();
    await this.profile.getByRole('heading', { name: PLATFORM_PROFILE_COPY.heading }).waitFor();
  }

  /** The profile's academy is the typed name `name`. */
  async expectProfileAcademy(name: string): Promise<void> {
    await expect(this.profile.getByLabel(PLATFORM_PROFILE_COPY.academyTyped)).toBeChecked();
    await expect(this.academyName).toHaveValue(name);
  }
}
