import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const WCAG_2_1_A_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const AXE_ERROR_CHECK = 'error-occurred';

type AxeResults = Awaited<ReturnType<AxeBuilder['analyze']>>;
type Violation = AxeResults['violations'][number];
type ViolatingNode = Violation['nodes'][number];

function diagnose(node: ViolatingNode): Record<string, unknown> {
  const checks = [...node.any, ...node.all];
  // axe types `data` as `any`; keep it opaque and let the diff render it.
  const data: unknown = checks.find(check => check.data)?.data;
  return {
    target: node.target.join(' '),
    why: checks.map(check => check.message).join('; '),
    ...(data === undefined || data === null ? {} : { data }),
  };
}

/**
 * Scans the page for WCAG 2.1 A/AA violations; a failure diff lists each offending node and why.
 * `include` (a CSS selector) limits the scan to that part of the page.
 */
export async function expectNoWcagViolations(page: Page, include?: string): Promise<void> {
  const builder = new AxeBuilder({ page }).withTags(WCAG_2_1_A_AA);
  const results = await (include ? builder.include(include) : builder).analyze();

  // A rule that crashes reports "incomplete", not a violation, and can skip the whole page.
  expect(
    results.incomplete
      .filter(result =>
        result.nodes.some(node => [...node.any, ...node.all, ...node.none].some(check => check.id === AXE_ERROR_CHECK)),
      )
      .map(result => result.id),
    'axe rules that crashed instead of evaluating the page',
  ).toEqual([]);

  expect(
    results.violations.map(violation => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map(diagnose),
    })),
  ).toEqual([]);
}
