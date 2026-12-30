"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import { useFinanceOrders, useFinanceSummary } from "@/src/hooks/use-admin-finance";
import { FinanceOrder, FinanceRange, FinanceSellerPart, SellerPayoutState } from "@/src/types/admin-finance";

const money = (value: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(value);

const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

const STATE: Record<SellerPayoutState, { label: string; tone: string }> = {
  AWAITING_DELIVERY: { label: "Not delivered yet", tone: "bg-surface-2 text-muted" },
  IN_RETURN_WINDOW: { label: "In return window", tone: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300" },
  ON_HOLD: { label: "On hold (problem reported)", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" },
  READY: { label: "Ready to pay", tone: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300" },
  SENDING: { label: "Transfer sending", tone: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300" },
  PAID: { label: "Seller paid", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" },
  PAID_AT_CHECKOUT: { label: "Paid at checkout (split)", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" },
  MANUAL_LEDGER: { label: "Older order - paid by hand", tone: "bg-surface-2 text-muted" },
  NOTHING_DUE: { label: "Refunded - nothing due", tone: "bg-surface-2 text-muted" },
  GIFT_UNCLAIMED: { label: "Gift not claimed yet", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" },
};

const RANGES: { id: FinanceRange; label: string }[] = [
  { id: "7", label: "7 days" },
  { id: "30", label: "30 days" },
  { id: "90", label: "90 days" },
  { id: "all", label: "All time" },
];

function Line({ label, value, strong, muted, negative }: { label: React.ReactNode; value: number; strong?: boolean; muted?: boolean; negative?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
      <span className={`min-w-0 ${muted ? "text-subtle" : "text-muted"}`}>{label}</span>
      <span className={`shrink-0 tabular-nums ${strong ? "font-semibold text-ink" : muted ? "text-subtle" : "text-ink"}`}>
        {negative && value > 0 ? "−" : ""}
        {money(value)}
      </span>
    </div>
  );
}

function BalanceCard() {
  const { data, isLoading } = useFinanceSummary();
  if (isLoading || !data) return <div className="h-48 animate-pulse rounded-2xl bg-surface-2" />;

  const owed = data.owed;
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h3 className="text-[15px] font-semibold text-ink">Your Paystack balance</h3>
      <p className="mt-0.5 text-[12.5px] text-muted">
        Customers&apos; payments settle here. Part of it is sellers&apos; and buyers&apos; money - only withdraw what&apos;s yours.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-surface-2 p-3.5">
          <p className="text-[11.5px] font-medium uppercase tracking-wide text-subtle">In Paystack now</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">
            {data.paystackBalance === null ? "Unavailable" : money(data.paystackBalance)}
          </p>
        </div>
        <div className="rounded-xl bg-surface-2 p-3.5">
          <p className="text-[11.5px] font-medium uppercase tracking-wide text-subtle">Owed to sellers &amp; buyers</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-ink">{money(owed.total)}</p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-500/10">
          <p className="text-[11.5px] font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Yours to withdraw</p>
          <p className="mt-1 text-[20px] font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
            {data.nestlyCanWithdraw === null ? "-" : money(data.nestlyCanWithdraw)}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-1.5">
        <Line label="Sellers - not delivered yet" value={owed.sellersHeldByState.AWAITING_DELIVERY} />
        <Line label="Sellers - in return window" value={owed.sellersHeldByState.IN_RETURN_WINDOW} />
        <Line label="Sellers - on hold (problem reported)" value={owed.sellersHeldByState.ON_HOLD} />
        <Line label="Sellers - ready to pay" value={owed.sellersHeldByState.READY} />
        <Line label="Sellers - older orders paid by hand" value={owed.sellersOlderOrders} />
        <Line label="Gifts not claimed yet (refundable)" value={owed.unclaimedGifts} />
        <Line label="Refunds that failed (owed to buyers)" value={owed.refundsOwed} />
        {data.sendingNow > 0 && <Line label="Transfers sending now (already left the balance)" value={data.sendingNow} muted />}
        <Line label="Transfer fees paid so far (est.)" value={data.transferFeesPaid} muted />
      </div>

      <p className="mt-3 text-[11.5px] leading-snug text-subtle">
        {data.paystackBalance === null
          ? "Couldn't reach Paystack for the live balance - check the dashboard."
          : "Leave a little extra for refunds and Paystack fees. Older orders from before payouts were held may already have settled to your bank."}
      </p>
    </section>
  );
}

function SellerPart({ part }: { part: FinanceSellerPart }) {
  const state = STATE[part.state];
  const rate = part.commissionRates.length === 1 ? `${part.commissionRates[0]}%` : part.commissionRates.map((r) => `${r}%`).join(" / ");
  return (
    <div className="space-y-1.5 rounded-xl border border-line-soft p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 text-[13px] font-semibold text-ink">{part.store.name}</p>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${state.tone}`}>{state.label}</span>
      </div>
      <Line label="Items" value={part.itemsTotal} />
      <Line label={`Nestly commission (${rate}${part.referralRate ? ", referral rate" : ""})`} value={part.commission} negative />
      <Line label="Delivery fee (all to seller)" value={part.deliveryFee} />
      {part.refunded > 0 && <Line label="Refunded to buyer" value={part.refunded} muted />}
      <Line label="Seller gets" value={part.sellerShare} strong />
      {part.paidAt && (
        <p className="text-[11.5px] text-subtle">
          Paid {dateOf(part.paidAt)}
          {part.paidBy ? ` · ${part.paidBy}` : ""}
        </p>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: FinanceOrder }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-line bg-surface">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-start gap-3 p-4 text-left">
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold text-ink">
            {order.orderNumber}
            <span className="font-normal text-subtle"> · {dateOf(order.createdAt)}</span>
          </p>
          <p className="truncate text-[12px] text-muted">
            {order.buyer.name} · {order.sellers.map((s) => s.store.name).join(", ")}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
            <span className="text-muted">
              Seller <span className="font-semibold tabular-nums text-ink">{money(order.sellerShare)}</span>
            </span>
            <span className="text-muted">
              Nestly{" "}
              <span className={`font-semibold tabular-nums ${order.nestly.net < 0 ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-300"}`}>
                {money(order.nestly.net)}
              </span>
            </span>
            {order.refunded > 0 && <span className="text-amber-700 dark:text-amber-300">Refunded {money(order.refunded)}</span>}
            {order.refundOwed && <span className="font-semibold text-red-600 dark:text-red-400">Refund failed</span>}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[14px] font-semibold tabular-nums text-ink">{money(order.customerPaid)}</p>
          <p className="text-[11px] text-subtle">customer paid</p>
          <ChevronDown size={16} className={`ml-auto mt-1 text-subtle transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="space-y-3 border-t border-line-soft p-4">
          {order.sellers.map((part) => (
            <SellerPart key={part.store.id} part={part} />
          ))}
          <div className="space-y-1.5 rounded-xl bg-surface-2 p-3">
            <p className="text-[13px] font-semibold text-ink">Nestly</p>
            <Line label="Commission" value={order.nestly.commission} />
            {order.nestly.discount > 0 && (
              <Line label={`Coupon${order.nestly.couponCode ? ` (${order.nestly.couponCode})` : ""} - Nestly pays`} value={order.nestly.discount} negative />
            )}
            <Line label="Paystack fee (est.)" value={order.nestly.paystackFee} negative />
            <Line label="Nestly keeps" value={order.nestly.net} strong />
          </div>
          <p className="text-[11.5px] text-subtle">Buyer: {order.buyer.email}</p>
        </div>
      )}
    </div>
  );
}

/** Admin "Money": what Nestly's balance holds, and every order's split. */
export default function MoneyManager() {
  const [range, setRange] = useState<FinanceRange>("30");
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching } = useFinanceOrders({ page, search, range });
  const totals = data?.totals;

  return (
    <div className="space-y-6">
      <BalanceCard />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-[15px] font-semibold text-ink">Orders</h3>
          <div className="inline-flex w-fit gap-0.5 rounded-xl bg-surface-2 p-1">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setRange(r.id);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium ${range === r.id ? "bg-surface text-violet-700 shadow-sm dark:bg-track dark:text-violet-300" : "text-muted"}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5">
          <Search size={15} className="shrink-0 text-subtle" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Order number, buyer or store"
            className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-subtle"
          />
        </label>

        {totals && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: "Customers paid", value: totals.customerPaid },
              { label: "Sellers' share", value: totals.sellerShare },
              { label: "Commission", value: totals.commission },
              { label: "Nestly keeps", value: totals.nestlyNet, highlight: true },
            ].map((t) => (
              <div key={t.label} className="rounded-xl border border-line bg-surface p-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-subtle">{t.label}</p>
                <p className={`mt-0.5 text-[16px] font-semibold tabular-nums ${t.highlight ? "text-emerald-700 dark:text-emerald-300" : "text-ink"}`}>
                  {money(t.value)}
                </p>
              </div>
            ))}
            <p className="col-span-2 text-[11.5px] text-subtle sm:col-span-4">
              {totals.orders} order{totals.orders === 1 ? "" : "s"} · coupons {money(totals.discount)} · Paystack fees (est.) {money(totals.paystackFees)}
              {totals.refunded > 0 ? ` · refunded ${money(totals.refunded)}` : ""}
            </p>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-2" />
            ))}
          </div>
        ) : !data || data.orders.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-subtle">No paid orders {search ? "match that search" : "in this period"}.</p>
        ) : (
          <div className={`space-y-2 ${isFetching ? "opacity-70" : ""}`}>
            {data.orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}

        {data && data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 text-[13px]">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
              className="rounded-lg border border-line px-3 py-1.5 font-medium text-ink disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-muted">
              Page {page} of {data.pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= data.pagination.totalPages}
              className="rounded-lg border border-line px-3 py-1.5 font-medium text-ink disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
