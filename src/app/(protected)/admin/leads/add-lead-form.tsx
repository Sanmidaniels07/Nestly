"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, X } from "lucide-react";
import toast from "react-hot-toast";

import { createLead } from "@/src/services/vendor-invite.services";
import { LeadPlatform } from "@/src/types/vendor-invite";
import { apiError, fieldClass, followUpIso, PLATFORMS } from "./lead-ui";

const empty = { link: "", platform: "" as LeadPlatform | "", name: "", category: "", state: "", area: "", foundWhere: "", notes: "", followUp: "" };

// Add one vendor: paste their profile link (the platform and handle are
// read from it), or pick the platform and type the handle / number.
export default function AddLeadForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const set = (key: keyof typeof empty) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  // A full link is read as is; anything else needs a platform.
  const looksLikeLink = /[./]/.test(form.link) && !form.link.trim().startsWith("@");

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      createLead({
        ...(looksLikeLink ? { link: form.link.trim() } : { platform: (form.platform || undefined) as LeadPlatform | undefined, handle: form.link.trim() }),
        name: form.name.trim() || null,
        category: form.category.trim() || null,
        state: form.state.trim() || null,
        area: form.area.trim() || null,
        foundWhere: form.foundWhere.trim() || null,
        notes: form.notes.trim() || null,
        followUpAt: followUpIso(form.followUp),
      }),
    onSuccess: (response) => {
      toast.success(`Added @${response.data.handle}`);
      queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
      setForm((current) => ({ ...empty, category: current.category, state: current.state, foundWhere: current.foundWhere }));
      setError("");
    },
    onError: (err) => setError(apiError(err, "Couldn't add them. Please try again.")),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!form.link.trim()) return setError("Paste their profile link, or type their handle.");
        if (!looksLikeLink && !form.platform) return setError("Choose the platform for that handle, or paste their full profile link.");
        mutate();
      }}
      className="rounded-2xl border border-violet-200 bg-surface p-4 sm:p-5 dark:border-violet-500/30"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] font-semibold text-ink">Add a vendor</p>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-subtle hover:bg-surface-2 hover:text-ink">
          <X size={17} />
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_160px]">
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Profile link or handle</span>
          <input value={form.link} onChange={set("link")} placeholder="instagram.com/tolascakes · wa.me/234803... · @handle" className={`mt-1 ${fieldClass}`} autoFocus />
        </label>
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Platform {looksLikeLink && <span className="text-subtle">(from link)</span>}</span>
          <select value={form.platform} onChange={set("platform")} disabled={looksLikeLink} className={`mt-1 ${fieldClass} disabled:opacity-50`}>
            <option value="">Choose…</option>
            {PLATFORMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Business name</span>
          <input value={form.name} onChange={set("name")} placeholder="Tola's Cakes" className={`mt-1 ${fieldClass}`} />
        </label>
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Category</span>
          <input value={form.category} onChange={set("category")} placeholder="Cakes, Fashion, Phones…" className={`mt-1 ${fieldClass}`} />
        </label>
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">State</span>
          <input value={form.state} onChange={set("state")} placeholder="Lagos" className={`mt-1 ${fieldClass}`} />
        </label>
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Area</span>
          <input value={form.area} onChange={set("area")} placeholder="Festac" className={`mt-1 ${fieldClass}`} />
        </label>
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Where you found them</span>
          <input value={form.foundWhere} onChange={set("foundWhere")} placeholder="#lagoscakes, a Nairaland thread…" className={`mt-1 ${fieldClass}`} />
        </label>
        <label className="block">
          <span className="text-[12.5px] font-medium text-ink-2">Follow up on (optional)</span>
          <input type="date" value={form.followUp} onChange={set("followUp")} className={`mt-1 ${fieldClass}`} />
        </label>
      </div>
      <label className="mt-3 block">
        <span className="text-[12.5px] font-medium text-ink-2">Notes</span>
        <textarea value={form.notes} onChange={set("notes")} rows={2} className={`mt-1 ${fieldClass} h-auto py-2.5`} />
      </label>

      {error && <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[12px] text-subtle">Category, state and &quot;where found&quot; stay filled for the next one.</p>
        <button type="submit" disabled={isPending} className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 text-[14px] font-semibold text-white hover:bg-violet-700 disabled:opacity-60">
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Add
        </button>
      </div>
    </form>
  );
}
