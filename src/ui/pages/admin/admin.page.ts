import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute, LOCAL_ACCOUNT_SESSION_KEY, seedLocalSession, waitForRouteMounted } from '@ui/support';
import {
  ADMIN_COMPETITION_LIST,
  ADMIN_COUNTS,
  ADMIN_ROUTES,
  ADMIN_TAB_SCREENS,
  ADMIN_SIGN_IN,
  ADMIN_TAB_NAMES,
  ADMIN_TEST_IDS,
  type AdminCountKey,
} from './admin.constants';

/** The organiser summary routes an account holder's page must never call (`#8006`). */
const ADMIN_SUMMARY_PATHS = ['/api/v1/order/admin', '/api/v1/bjjeire-competition/admin'] as const;

/** Pixels left above a count when the page scrolls to it. */
const COUNT_SCROLL_MARGIN = 24;

export type AdminTabName = keyof typeof ADMIN_TAB_SCREENS;

export type AdminCountRead = Readonly<{ value: number; href: string | null }>;

/** The organiser's admin area: the overview and its tabs. Locators are added as scenarios are rehearsed. */
export class AdminPage {
  private readonly adminSummaryRequests: string[] = [];

  constructor(private readonly page: Page) {}

  private get main(): Locator {
    return this.page.getByRole('main');
  }

  async navigate(): Promise<void> {
    await gotoRoute(this.page, ADMIN_ROUTES.overview, this.main);
  }

  private get signInPrompt(): Locator {
    return this.page.getByTestId(ADMIN_SIGN_IN.testId);
  }

  /**
   * Readiness wait: the account session is still in this tab's `sessionStorage` after navigating, so the page started
   * signed in as the account holder and is not behaving like a visitor's. Asserts nothing; it times out when the
   * session was never seeded or the app dropped it.
   */
  async waitUntilAccountSessionKept(): Promise<void> {
    await this.page.waitForFunction(key => window.sessionStorage.getItem(key) !== null, LOCAL_ACCOUNT_SESSION_KEY);
  }

  /** Starts the pages signed in as an account holder (not the organiser): seeds that session before the SPA loads. Call before navigating. */
  async startSignedInAsAccount(session: Readonly<{ accessToken: string; expiresAt: string }>): Promise<void> {
    await seedLocalSession(this.page, LOCAL_ACCOUNT_SESSION_KEY, session);
  }

  /** Records every request to an organiser summary route from now on. Call before navigating. */
  recordAdminSummaryRequests(): void {
    this.page.on('request', request => {
      const { pathname } = new URL(request.url());
      if (ADMIN_SUMMARY_PATHS.some(path => pathname.startsWith(path))) {
        this.adminSummaryRequests.push(`${request.method()} ${pathname}`);
      }
    });
  }

  /**
   * Readiness wait: the page has settled on the sign-in gate, the screen the admin route renders when there is no
   * organiser session. Asserts nothing; it times out if the gate never shows, so the Then that follows fails, not
   * the When before it.
   */
  private async waitUntilSettledOnSignIn(): Promise<void> {
    await this.signInPrompt.waitFor();
  }

  /** No count and no tab bar is on the page, read once the page has settled. */
  async expectNoAdminDataShown(): Promise<void> {
    await this.waitUntilSettledOnSignIn();
    await expect(this.page.getByTestId(ADMIN_TEST_IDS.count)).toHaveCount(0);
    await expect(this.tabBar).toHaveCount(0);
  }

  /** No request to an organiser summary route was recorded, read once the page has settled. */
  async expectNoAdminSummaryRequests(): Promise<void> {
    await this.waitUntilSettledOnSignIn();
    expect(this.adminSummaryRequests).toEqual([]);
  }

  /** Presses the gate's Sign in button (the stack's local organiser sign-in) and waits for the gate to go. Asserts nothing. */
  async signInAsOrganiser(): Promise<void> {
    await this.page.getByTestId(ADMIN_SIGN_IN.buttonTestId).click();
    await this.signInPrompt.waitFor({ state: 'hidden' });
  }

  /** Presses the admin area's Sign out control and waits for the organiser sign-in gate. Asserts nothing. */
  async signOut(): Promise<void> {
    await this.page.getByTestId(ADMIN_TEST_IDS.signOut).click();
    await this.signInPrompt.waitFor();
  }

  /**
   * Opens an admin address in the same page, anchored on the page's main area, not on the sign-in gate (whether the
   * gate shows is the Then's claim). Asserts nothing about the screen.
   */
  async openAddress(route: string): Promise<void> {
    await gotoRoute(this.page, route, this.main);
  }

  /** Only the organiser sign-in is shown: the gate is visible, and the tab's own screen is absent beside it. */
  async expectOnlySignInShown(name: AdminTabName): Promise<void> {
    await expect(this.signInPrompt).toBeVisible();
    await expect(this.page.getByTestId(ADMIN_TAB_SCREENS[name])).toHaveCount(0);
  }

  async verifyIsLoaded(): Promise<void> {
    await waitForRouteMounted(this.main);
    await expect(this.page).toHaveURL(new RegExp(`${ADMIN_ROUTES.overview}$`));
    await expect(this.main).toBeVisible();
  }

  private get tabBar(): Locator {
    return this.page.getByTestId(ADMIN_TEST_IDS.tabs);
  }

  private countItem(key: AdminCountKey): Locator {
    return this.page
      .getByTestId(ADMIN_TEST_IDS.count)
      .filter({ has: this.page.getByRole('link', { name: ADMIN_COUNTS[key].label, exact: true }) });
  }

  /** The tabs the flags allow are all shown in the tab bar. */
  async expectTabs(): Promise<void> {
    for (const name of ADMIN_TAB_NAMES) {
      await expect(this.tabBar.getByRole('link', { name, exact: true })).toBeVisible();
    }
  }

  /** Each tab link is fully inside the viewport, not clipped or scrolled off-screen. */
  async expectTabsInViewport(): Promise<void> {
    for (const name of ADMIN_TAB_NAMES) {
      await expect(this.tabBar.getByRole('link', { name, exact: true })).toBeInViewport({ ratio: 1 });
    }
  }

  /**
   * Each count's name and figure are inside the viewport, not clipped or pushed sideways. A phone shows the list taller
   * than the screen, so each count is first scrolled to by the page's own vertical scroll: only the window scrolls, so
   * a count clipped inside a container or sitting off to the side still fails.
   */
  async expectCountsInViewport(): Promise<void> {
    for (const key of Object.keys(ADMIN_COUNTS) as AdminCountKey[]) {
      const item = this.countItem(key);
      await item.evaluate((element, margin) => {
        window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top - margin });
      }, COUNT_SCROLL_MARGIN);
      await expect(item.getByRole('link', { name: ADMIN_COUNTS[key].label, exact: true })).toBeInViewport({ ratio: 1 });
      await expect(item.getByTestId(ADMIN_TEST_IDS.countValue)).toBeInViewport({ ratio: 1 });
    }
  }

  /** Every count shows a link and a final figure (not the loading placeholder). */
  async expectCountsShown(): Promise<void> {
    for (const key of Object.keys(ADMIN_COUNTS) as AdminCountKey[]) {
      const item = this.countItem(key);
      await expect(item.getByRole('link', { name: ADMIN_COUNTS[key].label, exact: true })).toBeVisible();
      await expect(item.getByTestId(ADMIN_TEST_IDS.countValue)).toBeVisible();
    }
  }

  /** Readiness wait: every count shows its final figure, not the loading placeholder. Asserts nothing. */
  async waitUntilCountsShown(): Promise<void> {
    for (const key of Object.keys(ADMIN_COUNTS) as AdminCountKey[]) {
      await this.countItem(key).getByTestId(ADMIN_TEST_IDS.countValue).waitFor();
    }
  }

  /** Each count's figure and the address of its link. Call once the figures show. */
  async readCounts(): Promise<Record<AdminCountKey, AdminCountRead>> {
    const read = async (key: AdminCountKey): Promise<AdminCountRead> => {
      const item = this.countItem(key);
      const figure = (await item.getByTestId(ADMIN_TEST_IDS.countValue).textContent()) ?? '';
      const href = await item.getByRole('link', { name: ADMIN_COUNTS[key].label, exact: true }).getAttribute('href');
      return { value: Number(figure.trim()), href };
    };
    return {
      awaitingDispatch: await read('awaitingDispatch'),
      unsettledRefunds: await read('unsettledRefunds'),
      openForSignUp: await read('openForSignUp'),
      awaitingPayment: await read('awaitingPayment'),
    };
  }

  /** Follows the count of competitions open for sign-up, the way the organiser does: by its link. */
  async followOpenForSignUpCount(): Promise<void> {
    await this.countItem('openForSignUp')
      .getByRole('link', { name: ADMIN_COUNTS.openForSignUp.label, exact: true })
      .click();
  }

  private get competitionItems(): Locator {
    return this.page.getByTestId(ADMIN_COMPETITION_LIST.listItemTestId);
  }

  /** The Competitions tab is open on its open-for-sign-up list, and says so. */
  async expectOpenForSignUpListShown(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${ADMIN_COUNTS.openForSignUp.href.replace('?', '\\?')}$`));
    await expect(this.page.getByTestId(ADMIN_TEST_IDS.openFilterNotice)).toHaveText(
      new RegExp(ADMIN_COMPETITION_LIST.openFilterNotice),
    );
  }

  async expectCompetitionListed(name: string): Promise<void> {
    await expect(this.competitionItems.filter({ has: this.page.getByText(name, { exact: true }) })).toHaveCount(1);
  }

  async expectNoDraftListed(): Promise<void> {
    await expect(this.competitionItems.first()).toBeVisible();
    await expect(
      this.competitionItems.filter({
        has: this.page
          .getByTestId(ADMIN_COMPETITION_LIST.statusTestId)
          .filter({ hasText: ADMIN_COMPETITION_LIST.draftStatus }),
      }),
    ).toHaveCount(0);
  }

  /** Opens a tab by pressing its link in the tab bar. */
  async openTab(name: AdminTabName): Promise<void> {
    await this.tabBar.getByRole('link', { name, exact: true }).click();
  }

  /** Opens a tab, then waits for its own screen, so the next move starts from that tab. Asserts nothing. */
  async openTabAndWait(name: AdminTabName): Promise<void> {
    await this.openTab(name);
    await this.waitUntilScreenShown(name);
  }

  /** Reloads the page, keeping this tab's `sessionStorage`, and waits for the main area to mount. */
  async reload(): Promise<void> {
    await this.page.reload();
    await waitForRouteMounted(this.main);
  }

  private screen(name: AdminTabName): Locator {
    return this.page.getByTestId(ADMIN_TAB_SCREENS[name]).first();
  }

  /** Readiness wait: the tab's own screen is on the page. Asserts nothing. */
  async waitUntilScreenShown(name: AdminTabName): Promise<void> {
    await this.screen(name).waitFor();
  }

  async expectScreenOpen(name: AdminTabName): Promise<void> {
    await expect(this.screen(name)).toBeVisible();
  }

  /** The organiser sign-in is not shown. The tab's own screen is waited for first, so a loading page cannot pass. */
  async expectSignInNotShown(name: AdminTabName): Promise<void> {
    await this.waitUntilScreenShown(name);
    await expect(this.signInPrompt).toHaveCount(0);
  }

  /** The tab bar marks this tab as the open one. */
  async expectTabMarked(name: AdminTabName): Promise<void> {
    await expect(this.tabBar.getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'page');
  }

  /** The tab's screen sits inside the admin area: the tab bar is shown with it. */
  async expectScreenInsideAdminArea(name: AdminTabName): Promise<void> {
    await this.waitUntilScreenShown(name);
    await expect(this.tabBar).toBeVisible();
  }
}
