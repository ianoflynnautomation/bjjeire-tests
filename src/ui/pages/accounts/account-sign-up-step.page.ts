import { expect, type Locator, type Page } from '@playwright/test';
import { gotoRoute } from '@ui/support';
import {
  ACCOUNT_DETAILS_COPY as COPY,
  ACCOUNT_SIGN_UP_STEP_COPY as STEP_COPY,
  ACCOUNT_SIGN_UP_STEP_TEST_IDS as IDS,
  accountSignUpRoute,
} from './accounts.constants';

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export type CompetitorDetailsInput = Readonly<{
  nationality: string;
  dateOfBirth: string;
  gender: 'MALE' | 'FEMALE';
  belt: 'WHITE' | 'BLUE' | 'PURPLE' | 'BROWN' | 'BLACK';
}>;

/**
 * A competition's sign-up as an account holder meets it for the first time: the competitor details are asked for in
 * place of the divisions (`#7004`). It never submits the sign-up: only the details step is saved.
 */
export class AccountSignUpStepPage {
  constructor(private readonly page: Page) {}

  private get signUp(): Locator {
    return this.page.getByTestId(IDS.signUpRoot);
  }

  private get step(): Locator {
    return this.signUp.getByTestId(IDS.detailsStep);
  }

  private get divisionOptions(): Locator {
    return this.signUp.getByTestId(IDS.divisionOption);
  }

  async goTo(slug: string): Promise<void> {
    await gotoRoute(this.page, accountSignUpRoute(slug), this.signUp);
  }

  /**
   * Fills the step's fields and saves, and waits for the step to give way to the sign-up. Never submits the sign-up:
   * only the details step is saved (`PUT /api/v1/account/me`).
   */
  async giveDetails(details: CompetitorDetailsInput): Promise<void> {
    await this.step.getByLabel(COPY.nationality, { exact: true }).selectOption({ value: details.nationality });
    await this.step.getByLabel(COPY.dateOfBirth, { exact: true }).fill(details.dateOfBirth);
    await this.step.getByLabel(COPY.gender, { exact: true }).selectOption({ value: details.gender });
    await this.step.getByLabel(COPY.belt, { exact: true }).selectOption({ value: details.belt });
    await this.step.getByLabel(COPY.academyNone).check();
    await this.step.getByRole('button', { name: STEP_COPY.submit }).click();
    await this.step.waitFor({ state: 'detached' });
  }

  /** The sign-up asks for the competitor details: the step's heading and its form (its date of birth control) show. */
  async expectAsksForCompetitorDetails(): Promise<void> {
    await expect(this.step.getByRole('heading', { name: STEP_COPY.heading })).toBeVisible();
    await expect(this.step.getByLabel(COPY.dateOfBirth, { exact: true })).toBeVisible();
  }

  /** The sign-up no longer asks for the competitor details. The sign-up itself is the anchor. */
  async expectNoCompetitorDetailsAsked(): Promise<void> {
    await expect(this.signUp).toBeVisible();
    await expect(this.step).toHaveCount(0);
  }

  /**
   * No division is offered while the details step shows. The step's form is the anchor: the sign-up loads its divisions
   * after the page opens, so a count of zero read before the page has settled would pass whatever it offers.
   */
  async expectNoDivisionOffered(): Promise<void> {
    await expect(this.step.getByLabel(COPY.dateOfBirth, { exact: true })).toBeVisible();
    await expect(this.divisionOptions).toHaveCount(0);
  }

  /**
   * The sign-up offers exactly these divisions, each as its label and its id (the radio's value), and no other.
   */
  async expectDivisionsOffered(expected: readonly Readonly<{ id: string; label: string }>[]): Promise<void> {
    await expect(this.divisionOptions).toHaveText(expected.map(division => division.label));
    for (const { id, label } of expected) {
      await expect(this.divisionOptions.getByRole('radio', { name: label })).toHaveValue(id);
    }
  }

  /** The browser is still on this competition's sign-up address: the divisions did not come from another page. */
  async expectStillOnSignUp(slug: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(accountSignUpRoute(slug))}$`));
  }
}
