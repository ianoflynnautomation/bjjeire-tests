// spec: specs/features/admin.md
// seed: tests/agents/seed.spec.ts
import { test, adminTestConfig } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { expectNoWcagViolations } from '@ui/support';
import { squash } from '@squash/annotations';

test.use(adminTestConfig);

test.describe('Admin accessibility acceptance', { tag: ['@admin', '@a11y', '@desktop', '@squash'] }, () => {
  const givenCompetitionsAndMerchSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions', 'Merch');

  test(
    'organiser should find no accessibility violations on the admin overview',
    {
      tag: ['@acceptance', '@local-sign-in', '@bjjeire-competitions-on', '@merch-on'],
      annotation: squash({
        weight: 'medium',
        status: 'work in progress',
        nature: 'non functional',
        type: 'regression',
      }),
    },
    async ({ page, adminPage, organiser: _organiser }) => {
      await test.step('Given the environment reports BJJ Éire competitions and merch on', () => {
        givenCompetitionsAndMerchSwitchedOn();
      });

      await test.step('And the organiser is signed in with the local organiser sign-in', () => {
        // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
      });

      await test.step('When the organiser opens the admin area', async () => {
        await adminPage.navigate();
        await adminPage.waitUntilScreenShown('Overview');
        // Every count's figure shows, so the scan sees the final state, not the loading placeholders.
        await adminPage.waitUntilCountsShown();
      });

      await test.step('Then the overview shows no accessibility violations', async () => {
        await expectNoWcagViolations(page);
      });
    },
  );
});
