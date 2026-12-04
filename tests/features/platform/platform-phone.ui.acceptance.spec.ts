// spec: specs/features/platform.md
// seed: tests/agents/seed.spec.ts
import { test, platformTestConfig } from './fixtures';
import { expectNoSidewaysScroll } from '@ui/support';

test.use(platformTestConfig);

const MIN_TAP_TARGET_HEIGHT = 44;

test.describe('Platform UI acceptance: on a phone', { tag: ['@platform', '@ui', '@mobile'] }, () => {
  test('visitor should read the closure page on a phone', { tag: '@acceptance' }, async ({ platformPage, page }) => {
    await test.step('When a visitor opens `/events` on a phone', async () => {
      await platformPage.openOldDirectoryAddress('/events');
    });

    await test.step('Then the heading and the links are visible without sideways scrolling', async () => {
      await platformPage.expectClosureHeadingAndLinksWithinScreen();
      await expectNoSidewaysScroll(page);
    });

    await test.step('And the links are at least 44 px tall', async () => {
      await platformPage.expectClosureLinksAtLeastTall(MIN_TAP_TARGET_HEIGHT);
    });
  });
});
