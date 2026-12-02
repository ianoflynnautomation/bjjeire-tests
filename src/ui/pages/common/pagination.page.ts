import { expect, type Page } from '@playwright/test';

const TEST_IDS = {
  nextButton: 'pagination-next-button',
  pageIndicator: 'pagination-page-indicator',
  prevButton: 'pagination-prev-button',
  root: 'pagination',
} as const;

const PAGE_INDICATOR_PATTERN = /^(\d+)\s*\/\s*(\d+)$/;

const pagination = (page: Page) => page.getByTestId(TEST_IDS.root);
const pageIndicator = (page: Page) => pagination(page).getByTestId(TEST_IDS.pageIndicator);

async function readPageIndicator(page: Page): Promise<{ current: number; total: number }> {
  await expect(pageIndicator(page)).toHaveText(PAGE_INDICATOR_PATTERN);

  const text = (await pageIndicator(page).innerText()).trim();
  const [, current, total] = PAGE_INDICATOR_PATTERN.exec(text) ?? [];
  if (current === undefined || total === undefined) {
    throw new Error(`Unexpected pagination indicator: ${text}`);
  }
  return { current: Number(current), total: Number(total) };
}

export async function goToNextListPage(page: Page): Promise<void> {
  const { current, total } = await readPageIndicator(page);
  await pagination(page).getByTestId(TEST_IDS.nextButton).click();
  await expect(pageIndicator(page)).toHaveText(`${current + 1} / ${total}`);
}

export async function goToPreviousListPage(page: Page): Promise<void> {
  const { current, total } = await readPageIndicator(page);
  await pagination(page).getByTestId(TEST_IDS.prevButton).click();
  await expect(pageIndicator(page)).toHaveText(`${current - 1} / ${total}`);
}

export async function expectPageIndicator(page: Page, currentPage: number, totalPages: number): Promise<void> {
  await expect(pageIndicator(page)).toHaveText(`${currentPage} / ${totalPages}`);
}

/** True when there is no pager (one page) or the pager shows the last page. */
export async function isOnLastListPage(page: Page): Promise<boolean> {
  if ((await pagination(page).count()) === 0) return true;
  const { current, total } = await readPageIndicator(page);
  return current === total;
}

export async function currentListPageNumber(page: Page): Promise<number> {
  return (await readPageIndicator(page)).current;
}

/** Pages forward until the indicator shows the last page. Reads the page count from the pager. */
export async function goToLastListPage(page: Page): Promise<void> {
  for (;;) {
    const { current, total } = await readPageIndicator(page);
    if (current === total) return;
    await goToNextListPage(page);
  }
}

export async function expectListPageCountAbove(page: Page, count: number): Promise<void> {
  await expect(pageIndicator(page)).toHaveText(PAGE_INDICATOR_PATTERN);
  expect((await readPageIndicator(page)).total).toBeGreaterThan(count);
}

/** The pager shows a page after the first, and it is the last one. */
export async function expectOnLastListPageAfterFirst(page: Page): Promise<void> {
  const { current, total } = await readPageIndicator(page);
  expect(current).toBeGreaterThan(1);
  expect(current).toBe(total);
}

/** Pages back with the pager until the indicator shows the first page. */
export async function goToFirstListPage(page: Page): Promise<void> {
  for (;;) {
    const { current } = await readPageIndicator(page);
    if (current === 1) return;
    await goToPreviousListPage(page);
  }
}
