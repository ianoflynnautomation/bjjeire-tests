import type { APIRequestContext } from '@playwright/test';
import { z } from 'zod';
import { API_BASE_PATH, expectSchema } from '@api/support';
import { zPagedResponseAdminRegistrationDto, zPagedResponseBjjEireCompetitionSummaryDto } from '@api/generated/zod.gen';

/**
 * The generated contract has page schemas for the two competition lists but none for the order admin list, so that
 * route keeps a hand-written page schema that reads only the total.
 */
const orderPageSchema = z.object({ pagination: z.object({ totalItems: z.number() }) });

const totalOf = z.number();

/** The organiser's four lists, as the overview's counts link to them. Admin-owned: the admin slice imports no other. */
const LIST_READS = {
  awaitingDispatch: {
    path: `${API_BASE_PATH}/order/admin?status=CONFIRMED`,
    total: (body: unknown) => expectSchema(orderPageSchema, body).pagination.totalItems,
  },
  unsettledRefunds: {
    path: `${API_BASE_PATH}/order/admin?refundStatus=PENDING&refundStatus=FAILED`,
    total: (body: unknown) => expectSchema(orderPageSchema, body).pagination.totalItems,
  },
  openForSignUp: {
    path: `${API_BASE_PATH}/bjjeire-competition/admin?openForSignUp=true`,
    total: (body: unknown) =>
      expectSchema(totalOf, expectSchema(zPagedResponseBjjEireCompetitionSummaryDto, body).pagination?.totalItems),
  },
  awaitingPayment: {
    path: `${API_BASE_PATH}/bjjeire-competition/admin/registration?status=AWAITING_PAYMENT`,
    total: (body: unknown) =>
      expectSchema(totalOf, expectSchema(zPagedResponseAdminRegistrationDto, body).pagination?.totalItems),
  },
} as const;

export type AdminListKey = keyof typeof LIST_READS;
export type AdminListTotals = Readonly<Record<AdminListKey, number>>;

async function readTotal(
  request: APIRequestContext,
  headers: Readonly<Record<string, string>>,
  key: AdminListKey,
): Promise<number> {
  const { path, total } = LIST_READS[key];
  const separator = path.includes('?') ? '&' : '?';
  const response = await request.get(`${path}${separator}page=1&pageSize=1`, { headers });
  if (!response.ok()) throw new Error(`GET ${path} -> ${response.status()}: ${await response.text()}`);
  return total(await response.json());
}

/**
 * Reads `pagination.totalItems` of each organiser list at once (one page of one row: only the total is wanted), so
 * the four reads fall in the same instant and the comparison with the overview stays as tight as it can be.
 */
export async function readAdminListTotals(
  request: APIRequestContext,
  headers: Readonly<Record<string, string>>,
): Promise<AdminListTotals> {
  const [awaitingDispatch, unsettledRefunds, openForSignUp, awaitingPayment] = await Promise.all([
    readTotal(request, headers, 'awaitingDispatch'),
    readTotal(request, headers, 'unsettledRefunds'),
    readTotal(request, headers, 'openForSignUp'),
    readTotal(request, headers, 'awaitingPayment'),
  ]);
  return { awaitingDispatch, unsettledRefunds, openForSignUp, awaitingPayment };
}
