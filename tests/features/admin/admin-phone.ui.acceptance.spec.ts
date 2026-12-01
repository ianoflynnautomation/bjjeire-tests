// spec: specs/features/admin.md
// seed: tests/agents/seed.spec.ts
import { test, adminTestConfig } from './fixtures';
import { featureSwitchedOnGiven } from '@api/support';
import { expectNoSidewaysScroll, gotoAppShell } from '@ui/support';
import { squash } from '@squash/annotations';
import { ADMIN_NAV_LINK } from '@ui/pages/sections/header.constants';

test.use(adminTestConfig);

// `@mobile` runs on the phone projects only, as `stores-merch-phone.ui.acceptance.spec.ts` does. The organiser starts
// signed in: the shared `organiser` fixture seeds the local organiser session before the first page.
test.describe('Admin UI acceptance: on a phone', { tag: ['@admin', '@ui', '@mobile', '@squash'] }, () => {
  const givenCompetitionsOrMerchSwitchedOn = featureSwitchedOnGiven.any('BjjEireCompetitions', 'Merch');

  test(
    'organiser should reach the admin area from the menu on a phone, with the header still fitting',
    {
      tag: ['@acceptance', '@local-sign-in', '@competitions-or-merch-on'],
      annotation: squash({
        weight: 'medium',
        status: 'work in progress',
        nature: 'non functional',
        type: 'regression',
      }),
    },
    async ({ page, headerSection, organiser: _organiser }) => {
      await test.step('Given the environment reports BJJ Éire competitions or merch on', () => {
        givenCompetitionsOrMerchSwitchedOn();
      });

      await test.step('And the organiser is signed in with the local organiser sign-in', () => {
        // The `organiser` fixture signs in and seeds the session before the first page; nothing to do or assert here.
      });

      // The phone project's own viewport: no resize, so the menu is opened at the width a phone shows it.
      await test.step('When the organiser opens the home page at phone width', async () => {
        await gotoAppShell(page, '/');
      });

      await test.step('And opens the menu', async () => {
        await headerSection.openMobileMenu();
      });

      await test.step('Then the page does not scroll sideways and the logo is clear of the controls', async () => {
        await expectNoSidewaysScroll(page);
        await headerSection.expectLogoClearOfControls();
      });

      await test.step('And the menu lists Admin leading to `/admin`', async () => {
        await headerSection.expectMenuLink(ADMIN_NAV_LINK.name, ADMIN_NAV_LINK.path);
      });
    },
  );

  const givenCompetitionsAndMerchSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions', 'Merch');

  test(
    'organiser should see the admin overview and its tabs fit a phone screen',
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

      await test.step('When the organiser opens the admin area at phone width', async () => {
        await adminPage.navigate();
        await adminPage.waitUntilScreenShown('Overview');
        await adminPage.waitUntilCountsShown();
      });

      await test.step('Then the page does not scroll sideways', async () => {
        await expectNoSidewaysScroll(page);
      });

      await test.step('And the tabs Overview, Competitions and Shop are all visible', async () => {
        await adminPage.expectTabs();
        await adminPage.expectTabsInViewport();
      });

      await test.step("And every count's name and figure is visible", async () => {
        await adminPage.expectCountsShown();
        await adminPage.expectCountsInViewport();
      });
    },
  );
});
