import { test as core } from '@api/fixtures';
import type { LocalAccount } from '@api/support';

export type CompetitionsApiFixtures = {
  /**
   * Thin alias of the shared `account` fixture (`@api/fixtures`), so the competitions specs keep their wording: a fresh
   * account the test owns, signed in through the stack's local route, with `accountProfile` saved, deleted after the test
   * (rule 5 of the data policy). Creates no sign-up.
   */
  competitor: LocalAccount;
};

/** The competitions API chain: `@api/fixtures` plus the `competitor` alias. Competitions API specs that need a competitor import this. */
export const test = core.extend<CompetitionsApiFixtures>({
  competitor: ({ account }, use) => use(account),
});

export { expect } from '@api/fixtures';
