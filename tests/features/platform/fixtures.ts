import { PlatformPage } from '@ui/pages/platform/platform.page';
import { test as core } from '@ui/fixtures';
import { ALL_FEATURES_ENABLED } from '@ui/fixtures/feature-flags.fixture';
import { pageFixture } from '@ui/fixtures/page-fixture';

export type PlatformUiFixtures = {
  platformPage: PlatformPage;
};

export const test = core.extend<PlatformUiFixtures>({
  platformPage: pageFixture(PlatformPage),
});

/**
 * Option values every platform spec runs with — each of them calls `test.use(platformTestConfig)`. The platform's
 * journeys need the stack's flag set, BJJ Éire competitions and merch both on, which the core fixtures pin off, so
 * both are pinned on here. A spec that needs a flag off sets it in its own `featureFlagOverrides`.
 */
export const platformTestConfig: Parameters<typeof test.use>[0] = {
  featureFlagOverrides: { ...ALL_FEATURES_ENABLED, BjjEireCompetitions: true, Merch: true },
};

export { expect } from '@ui/fixtures';
