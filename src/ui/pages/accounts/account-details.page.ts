import type { AccountDto } from '@api/features/accounts/accounts.types';
import { expect, type Locator, type Page } from '@playwright/test';
import {
  ACCOUNT_DETAILS_COPY as COPY,
  ACCOUNT_DETAILS_FORM_TEST_IDS as IDS,
  ACCOUNT_MEDAL_HISTORY_TEST_IDS as HISTORY,
  ACCOUNT_DETAILS_TEST_IDS,
  OWN_ACCOUNT_API_ROUTE,
} from './accounts.constants';

type CompetitorDetails = NonNullable<AccountDto['competitorDetails']>;

/** Competitor details the way the form displays them: option labels, and the date control's ISO value. */
export type CompetitorDetailsDisplay = Readonly<{
  nationality: string;
  dateOfBirth: string;
  gender: string;
  belt: string;
}>;

/** Details (`/account/profile`): the signed-in account's name, competitor details and email. */
export class AccountDetailsPage {
  constructor(private readonly page: Page) {}

  private get root(): Locator {
    return this.page.getByTestId(ACCOUNT_DETAILS_TEST_IDS.root);
  }

  private field(label: string): Locator {
    return this.root.getByLabel(label, { exact: true });
  }

  /** Readiness only, asserts nothing: returns once the saved details ("My details") are on screen, not the sign-in check. */
  async waitUntilDetailsShown(): Promise<void> {
    await this.root.getByRole('heading', { name: COPY.heading }).waitFor();
  }

  /** Readiness only, asserts nothing: returns once the medal counts are on screen, not the loading state. */
  async waitUntilMedalsLoaded(): Promise<void> {
    await this.root.getByTestId(HISTORY.gold).waitFor();
  }

  /** Readiness only, asserts nothing: returns once the "Create your account" form is on screen, not the sign-in check. */
  async waitUntilCreateFormShown(): Promise<void> {
    await this.root.getByRole('heading', { name: COPY.createHeading }).waitFor();
    await this.root.getByTestId(IDS.form).waitFor();
  }

  /** The "Create your account" form is on screen: the page is loaded, not still checking the sign-in. */
  async expectCreateFormShown(): Promise<void> {
    await expect(this.root.getByRole('heading', { name: COPY.createHeading })).toBeVisible();
    await expect(this.root.getByTestId(IDS.form)).toBeVisible();
  }

  /** The create form asks for a first name and a last name. */
  async expectAsksForNames(): Promise<void> {
    await expect(this.field(COPY.firstName)).toBeVisible();
    await expect(this.field(COPY.lastName)).toBeVisible();
  }

  /**
   * The form holds no date of birth, belt, gender or nationality control. The names are the anchor, so a form that has
   * not rendered cannot pass.
   */
  async expectNoDateBeltGenderOrNationalityAsked(): Promise<void> {
    await expect(this.field(COPY.firstName)).toBeVisible();
    for (const label of [COPY.dateOfBirth, COPY.belt, COPY.gender, COPY.nationality]) {
      await expect(this.field(label)).toHaveCount(0);
    }
  }

  /**
   * The form holds no competitor detail control at all: no date of birth, belt, gender or nationality, no academy choice
   * and no "Competitor details" section. The names are the anchor, so a form that has not rendered cannot pass.
   */
  async expectNoCompetitorDetailsAsked(): Promise<void> {
    await this.expectNoDateBeltGenderOrNationalityAsked();
    for (const label of [COPY.academyDirectory, COPY.academyTyped, COPY.academyNone]) {
      await expect(this.root.getByLabel(label)).toHaveCount(0);
    }
    await expect(this.root.getByRole('heading', { name: COPY.competitorHeading })).toHaveCount(0);
  }

  /**
   * Nothing of the deleted account's competitor details is shown as saved: neither its belt nor its academy text appears
   * on the page, no saved-details summary (the "details come later" note) or "incomplete" notice is shown, and no
   * competitor-details control is offered. The form is the anchor, so a page that has not rendered cannot pass.
   */
  async expectNoCompetitorDetailsShownAsSaved(earlier: Readonly<{ belt: string; academy: string }>): Promise<void> {
    await expect(this.root.getByTestId(IDS.form)).toBeVisible();
    await expect(this.root).not.toContainText(earlier.belt);
    await expect(this.root).not.toContainText(earlier.academy);
    await expect(this.root.getByTestId(IDS.incomplete)).toHaveCount(0);
    await expect(this.root.getByText(COPY.incomplete)).toHaveCount(0);
    await expect(this.root.getByTestId(IDS.competitorDetailsLater)).toHaveCount(0);
    await expect(this.root.getByRole('heading', { name: COPY.competitorHeading })).toHaveCount(0);
    for (const label of [COPY.dateOfBirth, COPY.belt, COPY.gender, COPY.nationality]) {
      await expect(this.field(label)).toHaveCount(0);
    }
  }

  /** No "Saved." notice is on the form. The form is the anchor, so a page that has not rendered cannot pass. */
  async expectNoSavedNotice(): Promise<void> {
    await expect(this.root.getByTestId(IDS.form)).toBeVisible();
    await expect(this.root.getByTestId(IDS.formNotice)).toHaveCount(0);
    await expect(this.root).not.toContainText(COPY.saved);
  }

  /** The create form asks for names only and nothing from an earlier account is filled in. */
  async expectNamesEmpty(): Promise<void> {
    await expect(this.field(COPY.firstName)).toHaveValue('');
    await expect(this.field(COPY.lastName)).toHaveValue('');
  }

  /** Gives the first and last name on the create form and saves, waiting for the app to say so. */
  async createAccount(firstName: string, lastName: string): Promise<void> {
    await this.field(COPY.firstName).fill(firstName);
    await this.field(COPY.lastName).fill(lastName);
    await this.save();
  }

  /** The saved account is shown ("My details") with this name, as the API stored it. */
  async expectSavedWithName(firstName: string, lastName: string): Promise<void> {
    await expect(this.root.getByRole('heading', { name: COPY.heading })).toBeVisible();
    await expect(this.field(COPY.firstName)).toHaveValue(firstName);
    await expect(this.field(COPY.lastName)).toHaveValue(lastName);
  }

  /** The account says the competitor details will be asked for at the first competition sign-up. */
  async expectCompetitorDetailsLaterNotice(): Promise<void> {
    await expect(this.root.getByTestId(IDS.competitorDetailsLater)).toHaveText(COPY.competitorDetailsLater);
  }

  /**
   * Deletes the account and waits for the API's answer. A refusal throws here, naming the status: the account would
   * otherwise stay, and every step after it would read the wrong account.
   */
  async deleteAccount(): Promise<void> {
    await this.root.getByTestId(IDS.delete).click();
    const deleted = this.page.waitForResponse(
      response => response.request().method() === 'DELETE' && OWN_ACCOUNT_API_ROUTE.test(response.url()),
    );
    await this.root.getByTestId(IDS.deleteConfirm).click();
    const response = await deleted;
    if (!response.ok()) throw new Error(`${response.url()} refused the deletion with status ${response.status()}`);
  }

  async chooseBelt(belt: string): Promise<void> {
    await this.field(COPY.belt).selectOption({ label: belt });
  }

  /** Says the academy is not listed and types its name. */
  async typeAcademy(name: string): Promise<void> {
    await this.root.getByLabel(COPY.academyTyped).check();
    await this.field(COPY.academyName).fill(name);
  }

  /** Says the academy is in the gym directory. */
  async chooseAcademyDirectory(): Promise<void> {
    await this.root.getByLabel(COPY.academyDirectory).check();
  }

  /** Searches the directory by part of a name and picks the result with exactly this name. */
  async searchAndPickGym(searchTerm: string, gymName: string): Promise<void> {
    await this.field(COPY.academySearch).fill(searchTerm);
    await this.root.getByTestId(IDS.academyOption).getByText(gymName, { exact: true }).click();
  }

  /**
   * Saves and waits until the form shows its notice, so what is read next is the saved record. A refused save shows an
   * error and no notice, so it times out here instead of letting a later read see the old record.
   */
  async save(): Promise<void> {
    await this.root.getByTestId(IDS.submit).click();
    await this.root.getByTestId(IDS.formNotice).waitFor();
  }

  /** Reloads Details, so the form is filled again from the API, and waits until the saved details are on screen. */
  async reload(): Promise<void> {
    await this.page.reload();
    await this.root.getByRole('heading', { name: COPY.heading }).waitFor();
  }

  async signOut(): Promise<void> {
    await this.root.getByTestId(IDS.signOut).click();
  }

  /** The option a select shows as chosen, by its label. */
  private chosenOption(label: string): Locator {
    return this.field(label).locator('option:checked');
  }

  async expectBelt(belt: string): Promise<void> {
    await expect(this.chosenOption(COPY.belt)).toHaveText(belt);
  }

  async expectTypedAcademy(name: string): Promise<void> {
    await expect(this.root.getByLabel(COPY.academyTyped)).toBeChecked();
    await expect(this.field(COPY.academyName)).toHaveValue(name);
  }

  async expectDirectoryAcademy(gymName: string): Promise<void> {
    await expect(this.root.getByLabel(COPY.academyDirectory)).toBeChecked();
    await expect(this.root.getByTestId(IDS.academySelected)).toHaveText(`${COPY.academySelected}: ${gymName}`);
  }

  async expectEmail(email: string): Promise<void> {
    await expect(this.root.getByTestId(IDS.email)).toHaveText(`${COPY.emailLabel} ${email}`);
  }

  /**
   * The saved competitor details are in the form as it displays them: the nationality, gender and belt as the label of
   * the option the select shows (not its code), the date of birth as the date control's value (ISO; the browser draws it
   * in its own locale format, which the DOM does not expose), a typed academy and the affiliation.
   */
  async expectCompetitorDetails(
    shown: CompetitorDetailsDisplay,
    details: Pick<CompetitorDetails, 'academy' | 'affiliation'>,
  ): Promise<void> {
    await expect(this.chosenOption(COPY.nationality)).toHaveText(shown.nationality);
    await expect(this.field(COPY.dateOfBirth)).toHaveValue(shown.dateOfBirth);
    await expect(this.chosenOption(COPY.gender)).toHaveText(shown.gender);
    await expect(this.chosenOption(COPY.belt)).toHaveText(shown.belt);
    await this.expectTypedAcademy(details.academy?.name ?? '');
    await expect(this.field(COPY.affiliation)).toHaveValue(details.affiliation ?? '');
  }

  /** No "competitor details are incomplete" notice. Call it once the details are shown, so an unrendered page fails. */
  async expectNoIncompleteNotice(): Promise<void> {
    await expect(this.root.getByTestId(IDS.incomplete)).toHaveCount(0);
    await expect(this.root.getByText(COPY.incomplete)).toHaveCount(0);
  }

  async expectMedals(counts: Readonly<{ gold: number; silver: number; bronze: number }>): Promise<void> {
    await expect(this.root.getByTestId(HISTORY.gold)).toHaveText(String(counts.gold));
    await expect(this.root.getByTestId(HISTORY.silver)).toHaveText(String(counts.silver));
    await expect(this.root.getByTestId(HISTORY.bronze)).toHaveText(String(counts.bronze));
  }

  async expectNoCompetitionsEntered(): Promise<void> {
    await expect(this.root.getByTestId(HISTORY.empty)).toHaveText(COPY.historyEmpty);
    await expect(this.root.getByTestId(HISTORY.row)).toHaveCount(0);
  }

  /** The competitions entered list has a row for this competition with these medal counts. */
  async expectCompetitionEntered(
    name: string,
    counts: Readonly<{ gold: number; silver: number; bronze: number }>,
  ): Promise<void> {
    const row = this.root.getByTestId(HISTORY.row).filter({ has: this.page.getByRole('link', { name, exact: true }) });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole('cell')).toHaveText([
      name,
      String(counts.gold),
      String(counts.silver),
      String(counts.bronze),
    ]);
  }
}
