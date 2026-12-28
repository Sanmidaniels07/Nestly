"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Check, Plus, Send, Store, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import Skeleton from "@/src/components/ui/skeleton";
import InviteVendorSheet from "@/src/components/invites/invite-vendor-sheet";
import { deleteVendorInvite, getMyVendorInvites } from "@/src/services/vendor-invite.services";
import { formatRelativeTime } from "@/src/lib/date";
import { ApiErrorResponse } from "@/src/types/api";
import { InviteStage, VendorInvite } from "@/src/types/vendor-invite";

// My vendor invites: every link the buyer made and how far it got. No
// reward for now - it's just nice to see your vendor join.
const STEPS: { stage: InviteStage; label: string }[] = [
  { stage: "SENT", label: "Link made" },
  { stage: "OPENED", label: "Opened" },
  { stage: "SIGNED_UP", label: "Signed up" },
  { stage: "STORE_OPEN", label: "Shop open" },
  { stage: "FIRST_SALE", label: "Selling" },
];
const ORDER = STEPS.map((step) => step.stage);

export default function MyInvitesPage() {
  const [sheet, setSheet] = useState<{ invite?: VendorInvite } | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["vendor-invites", "me"], queryFn: getMyVendorInvites, select: (r) => r.data });

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-1 py-4 sm:py-6">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-fraunces)] text-[28px] leading-tight text-ink sm:text-[32px]">My vendor invites</h1>
          <p className="mt-1 text-[13.5px] text-muted">Vendors you&apos;ve invited to Nestly, and how far they&apos;ve got.</p>
        </div>
        <button
          type="button"
          onClick={() => setSheet({})}
          className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-[14px] font-semibold text-white transition hover:brightness-110"
        >
          <Plus size={17} /> Invite
        </button>
      </div>

      {data && data.invites.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {[
            ["Invited", data.summary.sent],
            ["Opened", data.summary.opened],
            ["Joined", data.summary.joined],
            ["Selling", data.summary.selling],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-line bg-surface px-3 py-3 text-center">
              <p className="font-[family-name:var(--font-mono)] text-[20px] font-semibold text-ink">{value}</p>
              <p className="text-[11.5px] text-muted">{label}</p>
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : !data?.invites.length ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-500/10">
            <Store size={24} />
          </span>
          <p className="mt-4 text-[16px] font-semibold text-ink">Invite a vendor you buy from</p>
          <p className="mx-auto mt-1 max-w-sm text-[13.5px] leading-relaxed text-muted">
            When your Instagram or WhatsApp vendor is on Nestly, you can pay them safely - your money is protected until your order arrives.
          </p>
          <button
            type="button"
            onClick={() => setSheet({})}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-5 text-[14px] font-semibold text-white hover:bg-violet-700"
          >
            <Send size={16} /> Make an invite link
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {data.invites.map((invite) => (
            <InviteRow key={invite.id} invite={invite} onSend={() => setSheet({ invite })} />
          ))}
        </ul>
      )}

      {sheet && <InviteVendorSheet existing={sheet.invite} onClose={() => setSheet(null)} />}
    </div>
  );
}

function InviteRow({ invite, onSend }: { invite: VendorInvite; onSend: () => void }) {
  const queryClient = useQueryClient();
  const reached = ORDER.indexOf(invite.stage);
  const { mutate: remove, isPending } = useMutation({
    mutationFn: () => deleteVendorInvite(invite.id),
    onSuccess: () => {
      toast.success("Invite removed");
      queryClient.invalidateQueries({ queryKey: ["vendor-invites", "me"] });
    },
    onError: (error) => toast.error((error as AxiosError<ApiErrorResponse>).response?.data?.message ?? "Couldn't remove it."),
  });
  const used = reached >= ORDER.indexOf("SIGNED_UP");

  return (
    <li className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[14.5px] font-semibold text-ink">{invite.store?.name ?? invite.vendorLabel ?? "Invite link"}</p>
          <p className="text-[12px] text-muted">
            Made {formatRelativeTime(invite.createdAt)}
            {invite.openCount > 0 && ` · opened ${invite.openCount} time${invite.openCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {!used && (
            <button
              type="button"
              onClick={onSend}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-[12.5px] font-semibold text-ink-2 hover:border-violet-300 hover:text-violet-700 dark:hover:border-violet-500/40 dark:hover:text-violet-300"
            >
              <Send size={14} /> Send
            </button>
          )}
          {!used && (
            <button
              type="button"
              onClick={() => remove()}
              disabled={isPending}
              aria-label="Remove invite"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-subtle hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-500/10"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>

      {/* How far it got */}
      <ol className="mt-3.5 flex items-center gap-1" aria-label={`Progress: ${STEPS[reached]?.label}`}>
        {STEPS.map((step, index) => (
          <li key={step.stage} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className={`h-1.5 w-full rounded-full ${index <= reached ? "bg-violet-600" : "bg-track"}`} />
            <span className={`truncate text-[10.5px] ${index <= reached ? "font-semibold text-violet-700 dark:text-violet-300" : "text-subtle"}`}>
              {index === reached && index > 0 && <Check size={10} className="mr-0.5 inline" />}
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      {invite.store && (
        <Link
          href={`/marketplace/seller/${invite.store.slug}`}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-violet-700 hover:underline dark:text-violet-300"
        >
          <Store size={14} /> Visit their shop
        </Link>
      )}
    </li>
  );
}
