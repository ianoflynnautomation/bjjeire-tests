import { expect, type Locator, type Page } from '@playwright/test';
import { escapeRegExp, gotoAppShell, gotoRoute } from '@ui/support';
import {
  BJJEIRE_COMPETITION_COPY,
  BJJEIRE_COMPETITION_TEST_IDS as IDS,
  DEFAULT_PAGE_HEADER_TEST_ID,
  REGISTRATION_WINDOW_PATTERN,
  bjjEireCompetitionPath,
  bjjEireCompetitionSignUpPath,
} from './competitions.constants';

/** One BJJ Éire competition's public page, at `/competitions/{slug}`. */
export class BjjEireCompetitionPage {
  constructor(private readonly page: Page) {}

  private get main(): Locator {
    return this.page.getByRole('main');
  }

  private get notFoundHeading(): Locator {
    return this.main.getByRole('heading', { level: 1, name: BJJEIRE_COMPETITION_COPY.notFoundTitle, exact: true });
  }

  /** A direct load of a competition's page: the page's own root is the route anchor, because the title shows the site default first. */
  async goTo(slug: string): Promise<void> {
    await gotoRoute(this.page, bjjEireCompetitionPath(slug), this.page.getByTestId(IDS.root));
  }

  /** A direct load of an address no competition has: there is no competition page to wait for. */
  async goToUnknownAddress(slug: string): Promise<void> {
    await gotoRoute(this.page, bjjEireCompetitionPath(slug), this.notFoundHeading);
  }

  /** A direct load of an address the app no longer serves; only the shell is waited for. */
  async goToRetiredAddress(address: string): Promise<void> {
    await gotoAppShell(this.page, address);
  }

  async expectNotFound(): Promise<void> {
    await expect(this.notFoundHeading).toBeVisible();
  }

  async expectBackLinkToList(): Promise<void> {
    const link = this.main.getByRole('link', { name: BJJEIRE_COMPETITION_COPY.notFoundBackLink, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/competitions');
  }

  async expectAddress(slug: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${bjjEireCompetitionPath(slug)}$`));
  }

  /** A retired address is an unknown address: the app's default page (Events) is what shows. */
  async expectDefaultPageShown(): Promise<void> {
    await expect(this.page).toHaveURL(/\/events$/);
    await expect(this.page.getByTestId(DEFAULT_PAGE_HEADER_TEST_ID)).toBeVisible();
  }

  async expectDetails(expected: { name: string; date: string; venue: string; fee: string }): Promise<void> {
    await expect(this.page.getByTestId(IDS.name)).toHaveText(expected.name);
    await expect(this.page.getByTestId(IDS.date)).toHaveText(expected.date);
    await expect(this.page.getByTestId(IDS.venue)).toContainText(expected.venue);
    await expect(this.page.getByTestId(IDS.fee)).toHaveText(`${expected.fee} ${BJJEIRE_COMPETITION_COPY.feeNote}`);
  }

  async expectRegistrationWindowInIrishTime(): Promise<void> {
    await expect(this.page.getByTestId(IDS.window)).toHaveText(REGISTRATION_WINDOW_PATTERN);
  }

  async expectName(name: string): Promise<void> {
    await expect(this.page.getByTestId(IDS.name)).toHaveText(name);
  }

  /** The window as the page words it: `<opens> to <closes> (Irish time)`, for instants the caller renders. */
  async expectRegistrationWindow(opens: string, closes: string): Promise<void> {
    const { windowSeparator, timeZoneNote } = BJJEIRE_COMPETITION_COPY;
    await expect(this.page.getByTestId(IDS.window)).toHaveText(
      `${opens} ${windowSeparator} ${closes} (${timeZoneNote})`,
    );
  }

  /** Just the two times, in the page's own wording, without the label. */
  async expectWindowTimes(opens: string, closes: string): Promise<void> {
    await expect(this.page.getByTestId(IDS.window)).toContainText(
      `${opens} ${BJJEIRE_COMPETITION_COPY.windowSeparator} ${closes}`,
    );
  }

  async expectWindowLabelledIrishTime(): Promise<void> {
    await expect(this.page.getByTestId(IDS.window)).toContainText(`(${BJJEIRE_COMPETITION_COPY.timeZoneNote})`);
  }

  /** One group per discipline and gender, in order, each with its row count. */
  async expectDivisionGroups(groups: readonly { label: string; rows: number }[]): Promise<void> {
    const headings = this.page.getByTestId(IDS.divisionGroup).getByRole('heading');
    await expect(headings).toHaveText(groups.map(group => group.label));
    for (const { label, rows } of groups) {
      const group = this.page
        .getByTestId(IDS.divisionGroup)
        .filter({ has: this.page.getByRole('heading', { name: label, exact: true }) });
      await expect(group.getByTestId(IDS.divisionRow)).toHaveCount(rows);
    }
  }

  async expectDivisions(count: number): Promise<void> {
    await expect(this.page.getByTestId(IDS.divisionRow)).toHaveCount(count);
  }

  async expectRegistrationStatus(badge: string): Promise<void> {
    await expect(this.page.getByTestId(IDS.registrationStatus).getByText(badge, { exact: true })).toBeVisible();
  }

  /** The whole sentence on registration: fixed copy, or a date the caller renders from the API's instants. */
  async expectRegistrationMessage(sentence: string): Promise<void> {
    await expect(this.page.getByTestId(IDS.registrationMessage)).toHaveText(sentence);
  }

  async expectNoSignUpLink(): Promise<void> {
    await expect(this.page.getByTestId(IDS.signUpLink)).toHaveCount(0);
  }

  /** The one sign-up control the app renders, in the registration section. */
  private get signUpLink(): Locator {
    return this.page.getByTestId(IDS.registrationStatus).getByTestId(IDS.signUpLink);
  }

  /** The sign-up is offered: a visible, enabled "Sign up" link. It is never followed by this check. */
  async expectSignUpOffered(): Promise<void> {
    await expect(this.signUpLink).toBeVisible();
    await expect(this.signUpLink).toBeEnabled();
    await expect(this.signUpLink).toHaveText(BJJEIRE_COMPETITION_COPY.signUp);
  }

  async expectSignUpLeadsToCompetition(slug: string): Promise<void> {
    await expect(this.signUpLink).toHaveAttribute('href', bjjEireCompetitionSignUpPath(slug));
  }

  /** Chooses "Sign up". Only navigates: the sign-up itself is made on the next page, which no test submits. */
  async chooseSignUp(): Promise<void> {
    await this.signUpLink.click();
  }

  /** One division's podium on the Results section, found by its heading. */
  private podium(division: string): Locator {
    return this.page
      .getByTestId(IDS.leaderboard)
      .getByTestId(IDS.leaderboardPodium)
      .filter({ has: this.page.getByRole('heading', { level: 4, name: division, exact: true }) });
  }

  /** The Results section shows a recorded podium for the division, with its gold medallist. */
  async expectResultsPodiumGold(division: string, gold: string): Promise<void> {
    await expect(this.podium(division).getByTestId(IDS.leaderboardGold)).toContainText(gold);
  }

  /** The division's podium lists exactly these medallists, in this order, one medal row each. */
  async expectPodiumMedallists(
    division: string,
    medallists: readonly { medal: 'Gold' | 'Silver' | 'Bronze'; name: string }[],
  ): Promise<void> {
    const rows = this.podium(division).getByRole('listitem');
    await expect(rows).toHaveCount(medallists.length);
    for (const [index, { medal, name }] of medallists.entries()) {
      await expect(rows.nth(index)).toContainText(medal);
      await expect(rows.nth(index)).toContainText(name);
    }
  }

  /** Each medallist's row reads exactly `medal name academy · affiliation`: nothing else is shown. */
  async expectPodiumRowsShowOnlyPublicDetails(
    division: string,
    medallists: readonly { medal: string; name: string; academy: string; affiliation: string }[],
  ): Promise<void> {
    const rows = this.podium(division).getByRole('listitem');
    for (const [index, { medal, name, academy, affiliation }] of medallists.entries()) {
      await expect(rows.nth(index)).toHaveText(
        new RegExp(
          `^${escapeRegExp(medal)}\\s*${escapeRegExp(name)}\\s*${escapeRegExp(academy)} · ${escapeRegExp(affiliation)}$`,
        ),
      );
    }
  }

  /** The "No results yet" message is absent from the Results section. */
  async expectNoEmptyResultsMessage(): Promise<void> {
    await expect(this.page.getByTestId(IDS.leaderboard).getByTestId(IDS.leaderboardEmpty)).toHaveCount(0);
  }

  /** The Results section says results will appear as divisions finish. */
  async expectResultsToFollow(): Promise<void> {
    await expect(this.page.getByTestId(IDS.leaderboard).getByTestId(IDS.leaderboardEmpty)).toHaveText(
      BJJEIRE_COMPETITION_COPY.resultsEmpty,
    );
  }

  /** The Results section holds no podium, no ranking row and no winners block. */
  async expectNoPodiumRankingOrWinners(): Promise<void> {
    const leaderboard = this.page.getByTestId(IDS.leaderboard);
    await expect(
      leaderboard
        .getByTestId(IDS.leaderboardPodium)
        .or(leaderboard.getByTestId(IDS.leaderboardRankingRow))
        .or(leaderboard.getByTestId(IDS.leaderboardWinners)),
    ).toHaveCount(0);
  }

  /** The ranking table's rows read `rank name points`, in this order and no others. */
  private async expectRanking(
    testId: string,
    standings: readonly { rank: number; name: string; points: number }[],
  ): Promise<void> {
    const rows = this.page.getByTestId(IDS.leaderboard).getByTestId(testId).getByTestId(IDS.leaderboardRankingRow);
    await expect(rows).toHaveCount(standings.length);
    for (const [index, { rank, name, points }] of standings.entries()) {
      const cells = rows.nth(index).getByRole('cell');
      await expect(cells.nth(0)).toHaveText(String(rank));
      await expect(rows.nth(index).getByRole('rowheader')).toHaveText(name);
      await expect(cells.nth(1)).toHaveText(String(points));
    }
  }

  /** The academy ranking lists exactly these academies with their points, in this order. */
  async expectAcademyRanking(standings: readonly { rank: number; name: string; points: number }[]): Promise<void> {
    await this.expectRanking(IDS.leaderboardAcademyRanking, standings);
  }

  /** The affiliation ranking lists exactly these affiliations with their points, in this order. */
  async expectAffiliationRanking(standings: readonly { rank: number; name: string; points: number }[]): Promise<void> {
    await this.expectRanking(IDS.leaderboardAffiliationRanking, standings);
  }

  /** The division's podium carries the note that it adds no team points (fewer than two competitors). */
  async expectPodiumNote(division: string, note: string): Promise<void> {
    const noPoints = this.podium(division).getByTestId(IDS.leaderboardNoPoints);
    await expect(noPoints).toHaveText(note);
  }

  /** The winners block shows the winning academy, then the winning affiliation, and nothing else. */
  async expectWinners(winners: { academies: readonly string[]; affiliations: readonly string[] }): Promise<void> {
    const values = this.page.getByTestId(IDS.leaderboard).getByTestId(IDS.leaderboardWinners).locator('dd');
    await expect(values).toHaveText([winners.academies.join(', '), winners.affiliations.join(', ')]);
  }

  /** One division's block in the Competitors section, found by its level 3 heading. */
  private competitorDivision(heading: string): Locator {
    return this.page
      .getByTestId(IDS.competitors)
      .getByTestId(IDS.competitorsDivision)
      .filter({ has: this.page.getByRole('heading', { level: 3, name: heading, exact: true }) });
  }

  /** Exactly these competitors, in the listed order, each with its academy line (`academy · affiliation`, or "No academy"). */
  async expectCompetitors(heading: string, competitors: readonly { name: string; team: string }[]): Promise<void> {
    const rows = this.competitorDivision(heading).getByTestId(IDS.competitorsRow);
    await expect(rows).toHaveCount(competitors.length);
    for (const [index, competitor] of competitors.entries()) {
      await expect(rows.nth(index)).toHaveText(
        new RegExp(`^${escapeRegExp(competitor.name)}\\s*${escapeRegExp(competitor.team)}$`),
      );
    }
  }
}
