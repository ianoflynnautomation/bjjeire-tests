import type { APIRequestContext } from '@playwright/test';
import type { ZodType } from 'zod';
import { API_ROUTES, DEFAULT_PAGE, DEFAULT_PAGE_SIZE, expectSchema, get, type PaginatedResponse } from '@api/support';
import type { GetStoresPaginationQuery, StoreDto } from './stores.types';

export async function getStores(
  request: APIRequestContext,
  schema: ZodType<PaginatedResponse<StoreDto>>,
  { page = DEFAULT_PAGE, pageSize = DEFAULT_PAGE_SIZE }: GetStoresPaginationQuery = {},
): Promise<PaginatedResponse<StoreDto>> {
  const body = await get(request, API_ROUTES.stores, {
    params: { page, pageSize },
  });
  return expectSchema(schema, body);
}

const DIRECTORY_WALK_PAGE_SIZE = 100;
const DIRECTORY_WALK_MAX_PAGES = 50;

/** Every store the directory lists, walked page by page (`pageSize` 100) while `hasNextPage` holds, with the `totalItems` the first page reported. Fails if the walk exceeds its page bound. */
export async function getAllStores(
  request: APIRequestContext,
  schema: ZodType<PaginatedResponse<StoreDto>>,
): Promise<{ stores: StoreDto[]; reportedTotal: number }> {
  const stores: StoreDto[] = [];
  let reportedTotal = 0;
  for (let page = 1; page <= DIRECTORY_WALK_MAX_PAGES; page++) {
    const result = await getStores(request, schema, { page, pageSize: DIRECTORY_WALK_PAGE_SIZE });
    if (page === 1) reportedTotal = result.pagination.totalItems;
    stores.push(...result.data);
    if (!result.pagination.hasNextPage) return { stores, reportedTotal };
  }
  throw new Error(
    `Store directory still reports a next page after ${DIRECTORY_WALK_MAX_PAGES} pages of ${DIRECTORY_WALK_PAGE_SIZE}; the walk was stopped`,
  );
}
