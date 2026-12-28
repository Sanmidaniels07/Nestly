"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import Skeleton from "@/src/components/ui/skeleton";
import { createLeadTemplate, deleteLeadTemplate, getLeadTemplates, updateLeadTemplate } from "@/src/services/vendor-invite.services";
import { LeadTemplate } from "@/src/types/vendor-invite";
import { apiError, fieldClass } from "./lead-ui";

// The messages admins send vendors. {name} and {link} are filled in.
export default function TemplatesPanel() {
  const { data, isLoading } = useQuery({ queryKey: ["admin", "leads", "templates"], queryFn: getLeadTemplates, select: (r) => r.data });
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[13px] leading-relaxed text-muted">
          Write <code className="text-[12px]">{"{name}"}</code> where their name goes and <code className="text-[12px]">{"{link}"}</code> where their personal invite link goes. Short,
          friendly and personal works best - and say how you found them.
        </p>
        <button type="button" onClick={() => setAdding(true)} className="flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-4 text-[13.5px] font-semibold text-white hover:bg-violet-700">
          <Plus size={16} /> New message
        </button>
      </div>
      {adding && <TemplateEditor onDone={() => setAdding(false)} />}
      {isLoading ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : (
        <ul className="space-y-3">
          {data?.map((template) => (
            <TemplateEditor key={template.id} template={template} />
          ))}
        </ul>
      )}
    </div>
  );
}

function TemplateEditor({ template, onDone }: { template?: LeadTemplate; onDone?: () => void }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(template?.name ?? "");
  const [body, setBody] = useState(template?.body ?? "Hi {name}! ... {link}");
  const changed = !template || name !== template.name || body !== template.body;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "leads", "templates"] });

  const { mutate: save, isPending } = useMutation({
    mutationFn: () => (template ? updateLeadTemplate(template.id, { name: name.trim(), body: body.trim() }) : createLeadTemplate({ name: name.trim(), body: body.trim() })),
    onSuccess: () => {
      toast.success("Message saved");
      refresh();
      onDone?.();
    },
    onError: (err) => toast.error(apiError(err, "Couldn't save it.")),
  });
  const { mutate: toggle } = useMutation({
    mutationFn: () => updateLeadTemplate(template!.id, { isActive: !template!.isActive }),
    onSuccess: refresh,
  });
  const { mutate: remove } = useMutation({
    mutationFn: () => deleteLeadTemplate(template!.id),
    onSuccess: () => {
      toast.success("Message deleted");
      refresh();
    },
  });

  return (
    <li className={`list-none rounded-2xl border bg-surface p-4 ${template && !template.isActive ? "border-line opacity-70" : "border-line"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <input value={name} onChange={(event) => setName(event.target.value.slice(0, 60))} placeholder="Name, e.g. Fashion" className={`${fieldClass} max-w-xs font-semibold`} aria-label="Message name" />
        {template && (
          <span className="text-[12px] text-muted">
            Used for {template._count?.leads ?? 0} vendor{template._count?.leads === 1 ? "" : "s"}
          </span>
        )}
        <span className="flex-1" />
        {template && (
          <>
            <button type="button" onClick={() => toggle()} className="h-9 rounded-lg border border-line px-3 text-[12.5px] font-semibold text-ink-2">
              {template.isActive ? "Switch off" : "Switch on"}
            </button>
            <button type="button" onClick={() => remove()} aria-label="Delete message" className="flex h-9 w-9 items-center justify-center rounded-lg text-subtle hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10">
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
      <textarea value={body} onChange={(event) => setBody(event.target.value.slice(0, 1000))} rows={5} className={`mt-2.5 ${fieldClass} h-auto py-2.5 leading-relaxed`} aria-label="Message" />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className={`text-[12px] ${body.includes("{link}") ? "text-subtle" : "font-semibold text-amber-700 dark:text-amber-300"}`}>
          {body.includes("{link}") ? `${body.length}/1000` : "Add {link} so they get their invite link"}
        </p>
        <div className="flex gap-2">
          {onDone && (
            <button type="button" onClick={onDone} className="h-9 rounded-lg px-3 text-[12.5px] font-semibold text-muted">
              Cancel
            </button>
          )}
          <button
            type="button"
            disabled={!changed || isPending || !name.trim() || !body.includes("{link}")}
            onClick={() => save()}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 text-[12.5px] font-semibold text-white hover:bg-violet-700 disabled:opacity-40"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />} Save
          </button>
        </div>
      </div>
    </li>
  );
}
