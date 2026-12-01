import type { Page } from '@playwright/test';

/** Where the SPA keeps an account's local session (`LOCAL_ACCOUNT_SESSION_KEY` in the app's `account-auth.ts`). */
export const LOCAL_ACCOUNT_SESSION_KEY = 'bjjeire.localCompetitorSession';

/** Where the SPA keeps the organiser's local session (`LOCAL_SESSION_KEY` in the app's `admin-auth.ts`). */
export const LOCAL_ORGANISER_SESSION_KEY = 'bjjeire.localOrganiserSession';

/**
 * Opens the pages already signed in: seeds the SPA's local session into `sessionStorage` before it loads. Call it before
 * navigating. It seeds once per tab (a marker in the same storage), so a later reload does not bring back a session the
 * test has since ended or deleted.
 */
export async function seedLocalSession(
  page: Page,
  key: string,
  session: Readonly<{ accessToken: string; expiresAt: string }>,
): Promise<void> {
  await page.addInitScript(
    ([sessionKey, value, marker]) => {
      if (!sessionKey || !value || !marker || window.sessionStorage.getItem(marker)) return;
      window.sessionStorage.setItem(sessionKey, value);
      window.sessionStorage.setItem(marker, 'seeded');
    },
    [key, JSON.stringify(session), `pw.${key}Seeded`],
  );
}
