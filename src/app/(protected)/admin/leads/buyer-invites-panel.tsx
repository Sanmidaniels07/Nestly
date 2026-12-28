"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Send, Store } from "lucide-react";

import Skeleton from "@/src/components/ui/skeleton";
import { getBuyerInvites } from "@/src/services/vendor-invite.services";
import { formatRelativeTime } from "@/src/lib/date";
import { InviteStage } from "@/src/types/vendor-invite";

const STAGE_LABEL: Record<InviteStage, string> = {
  SENT: "Link made",
  OPENED: "Opened",
  SIGNED_UP: "Signed up",
  STORE_OPEN: "Shop open",
  FIRST_SALE: "Selling",
};

// Invite your vendor: what buyers have sent and how far it got.
export default function BuyerInvitesPanel() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "leads", "buyer-invites", page],
    queryFn: () => getBuyerInvites(page),
    select: (r) => r.data,
    placeholderData: keepPreviousData,
  });
  const r = data?.results;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {([
          ["Links made", r?.sent],
          ["Buyers", r?.buyers],
          ["Opened", r?.opened],
          ["Signed up", r?.signedUp],
          ["Shops opened", r?.joined],
          ["Selling", r?.selling],
        ] as const).map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-surface px-3 py-3">
            <p className="font-[family-name:var(--font-mono)] text-[20px] font-semibold text-ink">{value ?? "–"}</p>
            <p className="text-[11.5px] text-muted">{label}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : !data?.invites.length ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface-sunken px-8 py-14 text-center">
          <Send className="mx-auto h-8 w-8 text-faint" strokeWidth={1.5} />
          <p className="mt-3 text-[13.5px] text-muted">No buyer has invited a vendor yet. Buyers see &quot;Invite your vendor&quot; on their Me page, after ordering and on empty searches.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="border-b border-line-soft bg-surface-sunken text-[12px] uppercase tracking-wide text-subtle">
              <tr>
                <th className="px-4 py-2.5 font-medium">Buyer</th>
                <th className="px-4 py-2.5 font-medium">For</th>
                <th className="px-4 py-2.5 font-medium">Stage</th>
                <th className="px-4 py-2.5 font-medium">Made</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {data.invites.map((invite) => (
                <tr key={invite.id}>
                  <td className="px-4 py-3 font-medium text-ink">{invite.invitedBy?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-2">
                    {invite.store ? (
                      <Link href={`/marketplace/seller/${invite.store.slug}`} className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:underline dark:text-violet-300">
                        <Store size={13} /> {invite.store.name}
                      </Link>
                    ) : (
                      invite.vendorLabel ?? <span className="text-subtle">Not named</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${invite.stage === "FIRST_SALE" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : invite.stage === "SENT" ? "bg-surface-2 text-muted" : "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300"}`}>
                      {STAGE_LABEL[invite.stage]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatRelativeTime(invite.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-10 rounded-xl border border-line px-4 text-[13px] font-semibold disabled:opacity-40">
            Previous
          </button>
          <span className="text-[13px] text-muted">
            Page {data.page} of {data.pages}
          </span>
          <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="h-10 rounded-xl border border-line px-4 text-[13px] font-semibold disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
