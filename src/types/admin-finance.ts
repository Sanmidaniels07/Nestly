// GET /admin/finance/summary and /admin/finance/orders (admin "Money").

export type FinanceRoute = "HELD" | "SPLIT" | "MANUAL";

export type SellerPayoutState =
  | "AWAITING_DELIVERY"
  | "IN_RETURN_WINDOW"
  | "ON_HOLD"
  | "READY"
  | "SENDING"
  | "PAID"
  | "PAID_AT_CHECKOUT"
  | "MANUAL_LEDGER"
  | "NOTHING_DUE"
  | "GIFT_UNCLAIMED";

export interface FinanceSellerPart {
  store: { id: string; name: string; slug: string };
  route: FinanceRoute;
  state: SellerPayoutState;
  paidAt: string | null;
  paidBy: string | null;
  commissionRates: number[];
  referralRate: boolean;
  itemsTotal: number;
  commission: number;
  deliveryFee: number;
  sellerShare: number;
  refunded: number;
}

export interface FinanceOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: string;
  buyer: { name: string; email: string };
  giftUnclaimed: boolean;
  refundOwed: boolean;
  customerPaid: number;
  refunded: number;
  sellerShare: number;
  nestly: { commission: number; discount: number; couponCode: string | null; paystackFee: number; net: number };
  sellers: FinanceSellerPart[];
}

export interface FinanceOrdersResult {
  totals: {
    orders: number;
    customerPaid: number;
    refunded: number;
    sellerShare: number;
    commission: number;
    discount: number;
    paystackFees: number;
    nestlyNet: number;
  };
  orders: FinanceOrder[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface FinanceSummary {
  holdPayouts: boolean;
  automaticTransfers: boolean;
  paystackBalance: number | null;
  owed: {
    sellersHeld: number;
    sellersHeldByState: { AWAITING_DELIVERY: number; IN_RETURN_WINDOW: number; ON_HOLD: number; READY: number };
    sellersOlderOrders: number;
    unclaimedGifts: number;
    refundsOwed: number;
    total: number;
  };
  sendingNow: number;
  transferFeesPaid: number;
  nestlyCanWithdraw: number | null;
}

export type FinanceRange = "7" | "30" | "90" | "all";
