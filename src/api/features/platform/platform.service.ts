import type { APIResponse, APIRequestContext } from '@playwright/test';
import { env } from '@shared/config/env';

/** A page of the app's frontend (static files on the app host), requested as a crawler would. */
export function getAppPage(request: APIRequestContext, path: string): Promise<APIResponse> {
  return request.get(`${env.baseUrl}${path}`, { headers: { accept: 'text/html' } });
}
