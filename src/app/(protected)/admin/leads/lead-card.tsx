"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BellRing, Check, Copy, ExternalLink, Loader2, MapPin, StickyNote, Store, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { deleteLead, updateLead } from "@/src/services/vendor-invite.services";
import { fillTemplate, vendorInviteUrl } from "@/src/lib/vendor-invite";
import { formatRelativeTime } from "@/src/lib/date";
import { Lead, LeadStatus, LeadTemplate, LeadUpdate } from "@/src/types/vendor-invite";
import { apiError, fieldClass, followUpDay, followUpIso, platformLabel, STAGES } from "./lead-ui";

// One vendor: who they are, where they are with us, and the next step.
// "Copy message" fills the chosen template with their name and personal
// link, and marks them Messaged - the admin pastes it in their DMs.
export default function LeadCard({ lead, template }: { lead: Lead; template: LeadTemplate | null }) {
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
  const { mutate: update, isPending } = useMutation({
    mutationFn: (body: LeadUpdate) => updateLead(lead.id, body),
    onSuccess: refresh,
    onError: (err) => toast.error(apiError(err, "Couldn't save that.")),
  });
  const { mutate: remove, isPending: removing } = useMutation({
    mutationFn: () => deleteLead(lead.id),
    onSuccess: () => {
      toast.success(`Deleted @${lead.handle}`);
      refresh();
    },
    onError: (err) => toast.error(apiError(err, "Couldn't delete them.")),
  });

  const link = lead.invite ? vendorInviteUrl(lead.invite.path) : "";
  const joined = ["SIGNED_UP", "STORE_OPEN", "FIRST_SALE"].includes(lead.stage);
  const stage = STAGES[lead.stage];

  const copyMessage = async () => {
    if (!lead.invite) return toast.error("This vendor has no invite link yet - edit them to make one.");
    const name = lead.name?.trim() || (lead.platform === "WHATSAPP" ? "there" : `@${lead.handle}`);
    const text = template ? fillTemplate(template.body, { name, link }) : link;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast.success(template ? "Message copied - paste it in their DMs" : "Link copied");
    } catch {
      return toast.error("Couldn't copy - try again");
    }
    // Copying is the moment it's sent; remember which message it was.
    if (lead.status === "FOUND") update({ status: "MESSAGED", templateId: template?.id ?? null });
    else if (template && lead.template?.id !== template.id) update({ templateId: template.id });
  };

  const setStatus = (status: LeadStatus) => update({ status });

  return (
    <li className={`rounded-2xl border bg-surface p-4 ${lead.followUpDue ? "border-amber-300 dark:border-amber-500/40" : "border-line"}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {lead.profileUrl ? (
              <a href={lead.profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1 text-[15px] font-semibold text-ink hover:text-violet-700 dark:hover:text-violet-300">
                <span className="truncate">{lead.platform === "WHATSAPP" ? `+${lead.handle}` : `@${lead.handle}`}</span>
                <ExternalLink size={13} className="shrink-0 text-subtle" />
              </a>
            ) : (
              <span className="truncate text-[15px] font-semibold text-ink">{lead.handle}</span>
            )}
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted">{platformLabel(lead.platform)}</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${stage.tone}`}>{stage.label}</span>
          </div>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {[lead.name, lead.category].filter(Boolean).join(" · ") || "No details yet"}
            {(lead.area || lead.state) && (
              <span className="ml-1.5 inline-flex items-center gap-0.5">
                <MapPin size={11} /> {[lead.area, lead.state].filter(Boolean).join(", ")}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-[11.5px] text-subtle">
            {lead.foundWhere ? `Found via ${lead.foundWhere} · ` : ""}added {formatRelativeTime(lead.createdAt)}
            {lead.createdBy ? ` by ${lead.createdBy.name}` : ""}
            {lead.invite && lead.invite.openCount > 0 ? ` · link opened ${lead.invite.openCount}×` : ""}
            {lead.template ? ` · sent "${lead.template.name}"` : ""}
          </p>
        </div>

        {!joined && (
          <button
            type="button"
            onClick={copyMessage}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 text-[13px] font-semibold text-white hover:bg-violet-700"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />} {template ? "Copy message" : "Copy link"}
          </button>
        )}
      </div>

      {lead.store && (
        <Link href={`/marketplace/seller/${lead.store.slug}`} className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-violet-700 hover:underline dark:text-violet-300">
          <Store size={14} /> {lead.store.name}
          {lead.firstSaleAt ? ` · first sale ${formatRelativeTime(lead.firstSaleAt)}` : ""}
        </Link>
      )}

      {lead.followUpDue && (
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-[12px] font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
          <BellRing size={13} /> Follow-up due
        </p>
      )}

      {lead.notes && !notesOpen && <p className="mt-2 whitespace-pre-line rounded-lg bg-surface-sunken px-3 py-2 text-[12.5px] text-ink-2">{lead.notes}</p>}

      {/* Next steps */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
        {!joined &&
          (["MESSAGED", "REPLIED", "NOT_INTERESTED"] as LeadStatus[])
            .filter((status) => status !== lead.status)
            .map((status) => (
              <button
                key={status}
                type="button"
                disabled={isPending}
                onClick={() => setStatus(status)}
                className="h-8 rounded-lg border border-line px-2.5 text-[12px] font-semibold text-ink-2 hover:border-violet-300 hover:text-violet-700 disabled:opacity-50 dark:hover:border-violet-500/40 dark:hover:text-violet-300"
              >
                {status === "MESSAGED" ? "Messaged" : status === "REPLIED" ? "They replied" : "Not interested"}
              </button>
            ))}
        <label className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2 text-[12px] font-semibold text-ink-2">
          <BellRing size={13} className="text-subtle" />
          <span className="sr-only">Follow up on</span>
          <input
            type="date"
            value={followUpDay(lead.followUpAt)}
            onChange={(event) => update({ followUpAt: followUpIso(event.target.value) })}
            className="bg-transparent text-[12px] text-ink-2 outline-none"
            aria-label={`Follow up with ${lead.handle} on`}
          />
        </label>
        <button
          type="button"
          onClick={() => setNotesOpen((open) => !open)}
          className="flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-[12px] font-semibold text-ink-2 hover:border-violet-300"
        >
          <StickyNote size={13} /> Notes
        </button>
        <span className="flex-1" />
        {isPending && <Loader2 size={15} className="animate-spin text-violet-600" />}
        {confirmDelete ? (
          <span className="flex items-center gap-1.5 text-[12px]">
            <span className="text-muted">Delete?</span>
            <button type="button" onClick={() => remove()} disabled={removing} className="h-8 rounded-lg bg-red-600 px-2.5 font-semibold text-white disabled:opacity-60">
              Delete
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="h-8 rounded-lg px-2 font-semibold text-muted">
              Keep
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} aria-label={`Delete ${lead.handle}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-subtle hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {notesOpen && (
        <div className="mt-2.5">
          <textarea value={notes} onChange={(event) => setNotes(event.target.value.slice(0, 2000))} rows={3} className={`${fieldClass} h-auto py-2.5`} placeholder="Anything to remember about them" />
          <div className="mt-1.5 flex justify-end gap-2">
            <button type="button" onClick={() => setNotesOpen(false)} className="h-9 rounded-lg px-3 text-[12.5px] font-semibold text-muted">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => update({ notes: notes.trim() || null }, { onSuccess: () => setNotesOpen(false) })}
              className="h-9 rounded-lg bg-violet-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-violet-700"
            >
              Save notes
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
