import { test, expect } from '@playwright/test';
import { z } from 'zod';
import { env } from '@shared/config';
import { apiAuthHeaders } from './auth';
import { expectSchema } from './schemas';
import { API_ROUTES } from './routes';

/**
 * A feature flag a spec can need the environment to report on. The value is the flag's name on `/api/v1/featureflag`.
 */
export type SwitchableFeature = 'BjjEireCompetitions' | 'Merch';

type FeatureSet = Readonly<{ tag: string; envVar: string; state: () => string | undefined }>;

/** Which tag and environment variable selects the set that needs each flag, for the failure message. */
const FEATURE_SETS: Readonly<Record<SwitchableFeature, FeatureSet>> = {
  BjjEireCompetitions: {
    tag: '@bjjeire-competitions-on',
    envVar: 'BJJEIRE_COMPETITIONS_FLAG',
    state: () => env.bjjEireCompetitionsFlag,
  },
  Merch: { tag: '@merch-on', envVar: 'MERCH_FLAG', state: () => env.merchFlag },
};

/**
 * The Given step's failure message when `<envVar>` selected the tagged set but the environment's flag endpoint
 * reports the flag off, naming the variable, the tag and the flag.
 */
export function flagMismatchMessage(feature: SwitchableFeature): string {
  const { tag, envVar, state } = FEATURE_SETS[feature];
  return `${envVar}=${state() ?? 'unset'} selected the ${tag} set but the environment's flag endpoint reports ${feature}: false`;
}

function readFlagsOnce(features: readonly SwitchableFeature[]): Map<SwitchableFeature, boolean> {
  const reported = new Map<SwitchableFeature, boolean>();
  const schema = z.object(Object.fromEntries(features.map(feature => [feature, z.boolean()])));

  test.beforeAll(async ({ playwright }) => {
    const { ignoreHTTPSErrors, extraHTTPHeaders } = test.info().project.use;
    const flags = await playwright.request.newContext({
      ...(ignoreHTTPSErrors === undefined ? {} : { ignoreHTTPSErrors }),
      extraHTTPHeaders: { ...extraHTTPHeaders, ...(await apiAuthHeaders()) },
    });
    try {
      const response = await flags.get(`${env.apiUrl}${API_ROUTES.featureFlags}`);
      expect(response.ok(), `${response.url()} status ${response.status()}`).toBe(true);
      const body = expectSchema(schema, await response.json());
      for (const feature of features) reported.set(feature, body[feature] === true);
    } finally {
      await flags.dispose();
    }
  });

  return reported;
}

/**
 * Call inside a describe whose tests need the environment's API to serve `features`. Reads the environment's own flags
 * once per worker, from that describe's `beforeAll`, with the environment's own auth (only the calls under test are
 * anonymous), and returns the Given step. The step fails, naming the environment variable and the flag, for every flag
 * the endpoint reports off: `BJJEIRE_COMPETITIONS_FLAG` or `MERCH_FLAG` selects the tagged set, so a mismatch with the
 * real flag is a misconfiguration, not a result.
 *
 * Works for API and UI specs alike: the flag endpoint is addressed by the absolute API URL, because a UI project's
 * base URL is the site. Pinning a flag in the browser is not enough for a test whose API calls need the flag. Call it
 * only in a describe whose tests need that flag: a describe that holds a test for another flag (or for none, because
 * the browser pins it) must not read flags it does not need.
 *
 * Every named flag is required; for "at least one" use `featureSwitchedOnGiven.any`.
 *
 *   const givenSwitchedOn = featureSwitchedOnGiven('BjjEireCompetitions');
 *   await test.step('Given BJJ Éire competitions are switched on', () => givenSwitchedOn());
 */
export function featureSwitchedOnGiven(...features: readonly [SwitchableFeature, ...SwitchableFeature[]]): () => void {
  const reported = readFlagsOnce(features);

  return () => {
    for (const feature of features) {
      expect(reported.get(feature), flagMismatchMessage(feature)).toBe(true);
    }
  };
}

/**
 * Like `featureSwitchedOnGiven`, but the returned step passes when the environment reports at least one of `features`
 * on, and returns the flags it reports on, so a test can pick a part that is on. Otherwise it fails naming every
 * environment variable and each flag's reported state. For a describe whose tests carry `@competitions-or-merch-on`.
 *
 *   const given = featureSwitchedOnGiven.any('BjjEireCompetitions', 'Merch');
 *   const flagsOn = given();
 */
featureSwitchedOnGiven.any = (
  ...features: readonly [SwitchableFeature, ...SwitchableFeature[]]
): (() => readonly SwitchableFeature[]) => {
  const reported = readFlagsOnce(features);

  return () => {
    const variables = features.map(feature => FEATURE_SETS[feature].envVar).join(' and ');
    const states = features.map(feature => `${feature}: ${reported.get(feature) === true}`).join(', ');
    const on = features.filter(feature => reported.get(feature) === true);
    expect(
      on.length > 0,
      `${variables} allowed this test but the environment's flag endpoint reports ${states}; at least one of ${features.join(' or ')} must be true`,
    ).toBe(true);
    return on;
  };
};
