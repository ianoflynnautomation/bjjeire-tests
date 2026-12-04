import type { Page } from '@playwright/test';

const TEST_FLAG_OVERRIDES_GLOBAL = '__BJJEIRE_TEST_FLAG_OVERRIDES__';

// Flag names are the backend's wire contract (`/api/v1/featureflag`) and the
// app's `FeatureFlagName` union; renaming them here would stop them matching.
export type FeatureFlagOverrides = {
  BjjEvents: boolean;
  Gyms: boolean;
  Competitions: boolean;
  Stores: boolean;
  GymsMap?: boolean;
  EventsMap?: boolean;
  Merch?: boolean;
};

export const ALL_FEATURES_ENABLED: FeatureFlagOverrides = {
  BjjEvents: true,
  Gyms: true,
  // The wire name `Competitions` is the competitions module (spec 007). Pinned off so shared chrome
  // (no featured section, no account entry) is the same on every environment. Competitions specs set it on.
  // The SPA drops unknown keys, so a leftover `BjjEireCompetitions` key would not turn the module on.
  Competitions: false,
  Stores: true,
  // Pinned off for the same reason: only merch specs turn it on (`merchTestConfig`), so Shop stays off
  // on every environment, whatever the backend's `Merch` flag says.
  Merch: false,
};

export async function stubFeatureFlags(page: Page, flags: FeatureFlagOverrides = ALL_FEATURES_ENABLED): Promise<void> {
  // addInitScript runs before any page script on every navigation, so the
  // global is in place before `bootstrap()` reads it.
  await page.addInitScript(
    ({ key, value }: { key: string; value: FeatureFlagOverrides }) => {
      (window as unknown as Record<string, unknown>)[key] = value;
    },
    { key: TEST_FLAG_OVERRIDES_GLOBAL, value: flags },
  );
}
