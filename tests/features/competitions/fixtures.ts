import {
  mockBjjEireCompetitions,
  mockBjjEireCompetitionsServerError,
  mockCompetitions,
  mockCompetitionsPages,
  COMPETITIONS_ROUTE,
} from './mocks';
import type { LocalAccount } from '@api/support';
import { CompetitionCopyPage } from '@ui/pages/competitions/competition-copy.page';
import { BjjEireCompetitionAdminPage } from '@ui/pages/competitions/bjjeire-competition-admin.page';
import { BjjEireCompetitionPage } from '@ui/pages/competitions/bjjeire-competition.page';
import { CompetitionsPage } from '@ui/pages/competitions/competitions.page';
import { CompetitorSignInPage } from '@ui/pages/competitions/competitor-sign-in.page';
import { SignUpPage } from '@ui/pages/competitions/sign-up.page';
import { test as core } from '@ui/fixtures';
import { failureMockFixtures, type FailureMocks } from '@ui/fixtures/failure.fixture';
import { ALL_FEATURES_ENABLED } from '@ui/fixtures/feature-flags.fixture';
import { mockFixture } from '@ui/fixtures/mock-fixture';
import { pageFixture } from '@ui/fixtures/page-fixture';

export type CompetitionsUiFixtures = FailureMocks & {
  bjjEireCompetitionPage: BjjEireCompetitionPage;
  bjjEireCompetitionAdminPage: BjjEireCompetitionAdminPage;
  competitionCopyPage: CompetitionCopyPage;
  competitionsPage: CompetitionsPage;
  competitorSignInPage: CompetitorSignInPage;
  signUpPage: SignUpPage;
  mockBjjEireCompetitions: (body: unknown) => Promise<void>;
  mockBjjEireCompetitionsServerError: () => Promise<void>;
  mockCompetitions: (body: unknown) => Promise<void>;
  mockCompetitionsPages: (bodiesByPage: Readonly<Record<number, unknown>>) => Promise<void>;
  /**
   * Thin alias of the shared `account` fixture (`@ui/fixtures`), so the competitions specs keep their wording: the
   * competitor is the account the test owns, signed in, with `accountProfile` saved, deleted afterwards.
   */
  competitor: LocalAccount;
};

export const test = core.extend<CompetitionsUiFixtures>({
  competitor: ({ account }, use) => use(account),
  bjjEireCompetitionPage: pageFixture(BjjEireCompetitionPage),
  bjjEireCompetitionAdminPage: pageFixture(BjjEireCompetitionAdminPage),
  competitionCopyPage: pageFixture(CompetitionCopyPage),
  competitionsPage: pageFixture(CompetitionsPage),
  competitorSignInPage: pageFixture(CompetitorSignInPage),
  signUpPage: pageFixture(SignUpPage),
  mockBjjEireCompetitions: mockFixture(mockBjjEireCompetitions),
  mockBjjEireCompetitionsServerError: mockFixture(mockBjjEireCompetitionsServerError),
  mockCompetitions: mockFixture(mockCompetitions),
  mockCompetitionsPages: mockFixture(mockCompetitionsPages),
  ...failureMockFixtures(COMPETITIONS_ROUTE),
});

/**
 * Option values every competitions spec runs with — each of them calls
 * `test.use(competitionsTestConfig)`. `BjjEireCompetitions` is pinned on so the featured section, the BJJ Éire
 * competition pages and the account entry never depend on the environment's flag fetch; a spec that needs the flag
 * off in the browser sets it to `false` in its own `featureFlagOverrides`.
 * Put anything the whole feature needs here (`viewport`, `colorScheme`,
 * `featureFlagOverrides`, `timezoneId`, …) and every competitions spec picks it up
 * without being edited. The type is derived from this feature's own `test`, so
 * it accepts the core options plus any option this file later declares.
 */
export const competitionsTestConfig: Parameters<typeof test.use>[0] = {
  featureFlagOverrides: { ...ALL_FEATURES_ENABLED, BjjEireCompetitions: true },
};

export { expect } from '@ui/fixtures';
