import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import { HEADER_TEST_IDS } from '../sections/header.constants';
import {
  BJJEIRE_COMPETITION_TEST_IDS,
  COMPETITOR_PAGE_LOADED_TEST_IDS,
  COMPETITOR_PAGES,
  FEATURED_TEST_IDS,
  SIGN_UP_PAGE_TEST_IDS,
} from './competitions.constants';

/** The words visible on one page of the journey: where they were read, and what they said. */
export type PageCopy = Readonly<{ where: string; text: string }>;

/**
 * Reads what a competitor sees along the sign-up journey: the header, the page title and the BJJ Éire part of each page
 * (the featured section on Competitions, never the directory list). It only reads; the caller judges the words.
 */
export class CompetitionCopyPage {
  constructor(private readonly page: Page) {}

  private anyOf(testIds: readonly string[]): Locator {
    const [first = '', ...rest] = testIds;
    return rest.reduce((found, id) => found.or(this.page.getByTestId(id)), this.page.getByTestId(first));
  }

  /** Reads once `loaded` is showing: each page shows a loading state first, and sets its title when it mounts. */
  private async read(where: string, region: Locator, loaded: Locator): Promise<PageCopy[]> {
    await expect(region).toBeVisible();
    await expect(loaded.first()).toBeVisible();
    await expect(this.page).toHaveTitle(/\S/);
    return [
      { where: `${where}: header`, text: await this.page.getByTestId(HEADER_TEST_IDS.navigation).innerText() },
      { where: `${where}: page title`, text: await this.page.title() },
      { where: `${where}: page`, text: await region.innerText() },
    ];
  }

  /** The featured section of Competitions, which the caller has already opened. */
  readCompetitions(): Promise<PageCopy[]> {
    return this.read(
      'Competitions',
      this.page.getByTestId(FEATURED_TEST_IDS.section),
      this.page.getByTestId(FEATURED_TEST_IDS.card),
    );
  }

  /** The BJJ Éire competition's page, which the caller has already opened. */
  readCompetitionPage(): Promise<PageCopy[]> {
    return this.read(
      'Competition page',
      this.page.getByTestId(BJJEIRE_COMPETITION_TEST_IDS.root),
      this.anyOf([
        BJJEIRE_COMPETITION_TEST_IDS.leaderboardEmpty,
        BJJEIRE_COMPETITION_TEST_IDS.leaderboardAcademyRanking,
      ]),
    );
  }

  /** The sign-up page, which the caller has already opened. */
  readSignUpPage(): Promise<PageCopy[]> {
    return this.read(
      'Sign-up page',
      this.page.getByTestId(SIGN_UP_PAGE_TEST_IDS.root),
      this.page.getByTestId(SIGN_UP_PAGE_TEST_IDS.divisionOption),
    );
  }

  async readMySignUps(): Promise<PageCopy[]> {
    const { path, rootTestId } = COMPETITOR_PAGES.mySignUps;
    const root = this.page.getByTestId(rootTestId);
    await gotoRoute(this.page, path, root);
    return this.read('My sign-ups', root, this.anyOf(COMPETITOR_PAGE_LOADED_TEST_IDS.mySignUps));
  }

  async readProfile(): Promise<PageCopy[]> {
    const { path, rootTestId } = COMPETITOR_PAGES.profile;
    const root = this.page.getByTestId(rootTestId);
    await gotoRoute(this.page, path, root);
    return this.read('Profile', root, this.anyOf(COMPETITOR_PAGE_LOADED_TEST_IDS.profile));
  }
}
