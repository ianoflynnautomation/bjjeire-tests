// spec: specs/features/platform.md
// seed: tests/agents/seed.spec.ts
import { test, expect } from '@api/fixtures';
import { getAppPage } from '@api/features/platform/platform.service';
import { getSitemapPaths } from '@api/support';

const LIVE_PAGES = ['/', '/competitions', '/shop', '/about'];
const RETIRED_ADDRESS_PREFIXES = ['/gyms', '/events', '/stores', '/directory-closed'];

test.describe('Platform API acceptance', { tag: ['@platform', '@api'] }, () => {
  test(
    'client should find only live pages in the site map and noindex on the closure page',
    { tag: '@acceptance' },
    async ({ request }) => {
      const paths = await test.step('When a client requests the site map from the app', () => getSitemapPaths(request));

      const [closurePage, oldAddress] =
        await test.step('And requests `/directory-closed` and `/gyms` from the app host', () =>
          Promise.all([getAppPage(request, '/directory-closed'), getAppPage(request, '/gyms')]));

      await test.step('Then the site map lists exactly the home page, Competitions, Shop and About', () => {
        expect([...paths].sort()).toEqual([...LIVE_PAGES].sort());
      });

      await test.step('And it lists no `/gyms`, `/events`, `/stores` or `/directory-closed` address', () => {
        const retired = paths.filter(path =>
          RETIRED_ADDRESS_PREFIXES.some(prefix => path === prefix || path.startsWith(`${prefix}/`)),
        );
        expect(retired).toEqual([]);
      });

      await test.step('And both responses carry `X-Robots-Tag: noindex`', () => {
        expect(closurePage.headers()['x-robots-tag']).toBe('noindex');
        expect(oldAddress.headers()['x-robots-tag']).toBe('noindex');
      });
    },
  );
});
