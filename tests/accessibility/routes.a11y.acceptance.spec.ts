// spec: specs/features/accessibility.md
// seed: tests/agents/seed.spec.ts
import { TIMEOUTS } from '@shared/config/timeouts';
import { test, expect } from '@ui/fixtures';
import { expectNoWcagViolations, gotoRoute } from '@ui/support';
import { squash } from '@squash/annotations';

const ROUTES = [
  { name: 'Events', path: '/events', readyTestId: 'events-list-item' },
  { name: 'Gyms', path: '/gyms', readyTestId: 'gyms-list-item' },
  // The flags pin BjjEireCompetitions off here; competitions "visitor should see upcoming BJJ Éire competitions featured above the competition list" owns the featured section (and "…find no accessibility violations on the featured BJJ Éire competitions" its a11y scan).
  { name: 'Competitions', path: '/competitions', readyTestId: 'competitions-list-item' },
  { name: 'Shop', path: '/shop', readyTestId: 'stores-list-item' },
  { name: 'About', path: '/about', readyTestId: 'about-page' },
] as const;

test.describe('Accessibility acceptance', { tag: ['@a11y', '@desktop', '@squash'] }, () => {
  for (const { name, path, readyTestId } of ROUTES) {
    test(
      `${name} page should have no WCAG 2.1 A/AA violations`,
      {
        tag: '@acceptance',
        annotation: squash({ weight: 'medium', status: 'approved', nature: 'non functional', type: 'regression' }),
      },
      async ({ page }) => {
        test.setTimeout(TIMEOUTS.max);
        const ready = page.getByTestId(readyTestId).first();
        await gotoRoute(page, path, ready);
        await expect(ready).toBeVisible();

        await expectNoWcagViolations(page);
      },
    );
  }
});
