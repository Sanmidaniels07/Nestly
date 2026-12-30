"use client";

import { Package, Truck } from "lucide-react";
import { Product } from "@/src/types/product";

interface Props {
  product: Product;
}

export default function AvailabilityBadges({ product }: Props) {
  // No delivery zone or pickup point yet - can be viewed, not bought.
  const noDelivery = product.store?.canDeliver === false;
  const outOfStock = product.stock === 0;

  return (
    <div className="flex flex-wrap gap-2">
      <span
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium ${
          noDelivery
            ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300"
            : outOfStock
              ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300"
              : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        }`}
      >
        <Package size={13} />
        {noDelivery ? (
          "Not available yet"
        ) : outOfStock ? (
          "Out of stock"
        ) : (
          <>
            <span className="font-[family-name:var(--font-mono)]">{product.stock}</span> in stock
          </>
        )}
      </span>
      {product.store?.freeDelivery && !noDelivery && (
        <span className="flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-[13px] font-semibold text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
          <Truck size={13} /> Free delivery
        </span>
      )}
    </div>
  );
}
