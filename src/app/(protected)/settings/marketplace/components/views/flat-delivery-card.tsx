"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Tag } from "lucide-react";

import { useSetFlatDelivery } from "@/src/hooks/use-set-flat-delivery";

const money = (value: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

/**
 * "One delivery price for all zones": when on, every delivery zone charges
 * this price instead of its own. Zones still decide where the seller
 * delivers; pickup stays free.
 */
export default function FlatDeliveryCard({
  slug,
  fee,
  hasZones,
}: {
  slug: string;
  fee: number | null;
  hasZones: boolean;
}) {
  const { mutate: save, isPending } = useSetFlatDelivery(slug);
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState("");
  const [free, setFree] = useState(false);

  const on = fee !== null;

  const startEditing = () => {
    setPrice(on && fee > 0 ? String(fee) : "");
    setFree(on && fee === 0);
    setEditing(true);
  };

  const amount = free ? 0 : Number(price.replace(/[^0-9.]/g, ""));
  const valid = free || (price.trim() !== "" && Number.isFinite(amount) && amount > 0);

  const submit = () => {
    if (!valid) return;
    save(amount, { onSuccess: () => setEditing(false) });
  };

  if (editing) {
    return (
      <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50/60 p-4 dark:border-violet-500/30 dark:bg-violet-500/10">
        <p className="text-[14px] font-semibold text-ink">One delivery price for all zones</p>
        <label htmlFor="flat-delivery-price" className="mt-3 block text-[12.5px] font-medium text-ink-2">
          Delivery price
        </label>
        <div className="mt-1.5 flex h-11 items-center rounded-xl border border-line bg-surface px-3.5 focus-within:border-violet-400">
          <span className="text-[13.5px] text-muted">₦</span>
          <input
            id="flat-delivery-price"
            inputMode="numeric"
            value={free ? "0" : price}
            disabled={free}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="2,000"
            className="min-w-0 flex-1 bg-transparent px-1.5 text-[13.5px] text-ink outline-none placeholder:text-subtle disabled:text-muted"
          />
        </div>
        <label className="mt-2.5 flex items-center gap-2 text-[13px] text-ink">
          <input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} className="h-4 w-4 accent-violet-600" />
          Free delivery (₦0)
        </label>
        <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
          This only changes the price. You still deliver only to the areas in your zones. Applies to orders not yet paid,
          including what&apos;s already in buyers&apos; carts - paid orders keep their price.
        </p>
        <div className="mt-3.5 flex gap-2">
          <button
            type="button"
            onClick={submit}
            disabled={!valid || isPending}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-[13px] font-semibold text-white disabled:opacity-50"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)} className="h-10 rounded-xl px-3 text-[13px] font-medium text-muted hover:text-ink">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (on) {
    return (
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-ink">
              {fee === 0 ? "Free delivery everywhere you deliver" : `Everyone pays ${money(fee)} for delivery`}
            </p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
              Every zone below charges this instead of its own price. Pickup stays free.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={startEditing}
            className="h-9 rounded-lg border border-line bg-surface px-3.5 text-[12.5px] font-semibold text-ink hover:border-violet-300"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => save(null)}
            disabled={isPending}
            className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold text-muted hover:text-ink disabled:opacity-50"
          >
            {isPending && <Loader2 size={13} className="animate-spin" />}
            Turn off
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Tag size={16} className="mt-0.5 shrink-0 text-violet-600 dark:text-violet-400" />
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-ink">One delivery price for all zones</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
            {hasZones
              ? "Charge the same price everywhere you deliver, instead of each zone's own price."
              : "Add at least one delivery zone below first, so buyers know where you deliver."}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={startEditing}
        disabled={!hasZones}
        className="h-9 shrink-0 rounded-lg bg-violet-600 px-4 text-[12.5px] font-semibold text-white disabled:opacity-40"
      >
        Turn on
      </button>
    </div>
  );
}
