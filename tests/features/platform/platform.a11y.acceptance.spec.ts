// spec: specs/features/platform.md
// seed: tests/agents/seed.spec.ts
import { test, platformTestConfig } from './fixtures';
import { DIRECTORY_CLOSED } from '@ui/pages/platform/platform.constants';
import { expectNoWcagViolations } from '@ui/support';

test.use(platformTestConfig);

// The `a11y` project scans in the dark theme and `a11y-light` in the light theme (`npm run test:a11y` runs both).
test.describe('Platform accessibility acceptance', { tag: ['@platform', '@a11y', '@desktop'] }, () => {
  test(
    'visitor should find no accessibility violations on the closure page',
    { tag: '@acceptance' },
    async ({ page, platformPage }) => {
      await test.step('When a visitor opens `/directory-closed`', async () => {
        await platformPage.openOldDirectoryAddress(DIRECTORY_CLOSED.route);
      });

      await test.step('Then axe reports no violations, in the dark theme and in the light theme', async () => {
        await expectNoWcagViolations(page);
      });
    },
  );
});
