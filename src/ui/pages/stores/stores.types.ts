export type StoreCard = Readonly<{
  name: string;
  description: string | null;
  websiteUrl: string | null;
}>;

/** What the organiser's order list shows for one order: its status badge, refund and tracking notes, and whether it offers "Mark dispatched". */
export type AdminOrderRow = Readonly<{
  status: string;
  refundNote: string | null;
  trackingNote: string | null;
  offersMarkDispatched: boolean;
  offersRetryRefund: boolean;
}>;

/** One size of one product in the dashboard's stock table: what is left to sell and, when asked, its status badge. */
export type DashboardStockExpectation = Readonly<{ product: string; size: string; left: number; status?: string }>;
