"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BellRing, ChevronDown, FileUp, Plus, Search, Users } from "lucide-react";

import Skeleton from "@/src/components/ui/skeleton";
import { getLeads, getLeadTemplates, LeadFilters } from "@/src/services/vendor-invite.services";
import { Funnel, LeadPlatform, LeadStage } from "@/src/types/vendor-invite";
import AddLeadForm from "./add-lead-form";
import ImportLeads from "./import-leads";
import LeadCard from "./lead-card";
import { fieldClass, PLATFORMS, platformLabel, STAGE_ORDER, STAGES } from "./lead-ui";

const TEMPLATE_KEY = "nestly:lead-template";

export default function LeadsPanel() {
  const [panel, setPanel] = useState<"add" | "import" | null>(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<LeadFilters>({ page: 1 });
  const [templateId, setTemplateId] = useState<string>("");
  const [showResults, setShowResults] = useState(false);

  // Search as they type, a moment after they stop.
  useEffect(() => {
    const timer = setTimeout(() => setFilters((current) => ({ ...current, q: search.trim() || undefined, page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "leads", filters],
    queryFn: () => getLeads(filters),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  });
  const { data: templates } = useQuery({ queryKey: ["admin", "leads", "templates"], queryFn: getLeadTemplates, select: (r) => r.data });
  const active = (templates ?? []).filter((t) => t.isActive);

  // The template last used on this device, else the first one.
  const [seenTemplates, setSeenTemplates] = useState(templates);
  if (templates !== seenTemplates) {
    setSeenTemplates(templates);
    if (!templateId && templates) {
      let saved = "";
      try {
        saved = localStorage.getItem(TEMPLATE_KEY) ?? "";
      } catch {}
      const usable = templates.filter((t) => t.isActive);
      setTemplateId(usable.some((t) => t.id === saved) ? saved : usable[0]?.id ?? "none");
    }
  }
  const chooseTemplate = (id: string) => {
    setTemplateId(id);
    try {
      localStorage.setItem(TEMPLATE_KEY, id);
    } catch {}
  };
  const template = active.find((t) => t.id === templateId) ?? null;

  const funnel = data?.results.funnel;
  const set = (patch: Partial<LeadFilters>) => setFilters((current) => ({ ...current, ...patch, page: 1 }));

  return (
    <div className="space-y-4">
      {/* The funnel */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {([
          ["Vendors", funnel?.leads],
          ["Messaged", funnel?.messaged],
          ["Replied", funnel?.replied],
          ["Joined", funnel?.joined],
          ["Selling", funnel?.selling],
        ] as const).map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-surface px-3 py-3">
            <p className="font-[family-name:var(--font-mono)] text-[22px] font-semibold text-ink">{value ?? "–"}</p>
            <p className="text-[12px] text-muted">{label}</p>
          </div>
        ))}
      </div>

      {data && (data.results.byTemplate.length > 0 || data.results.byPlatform.length > 0) && (
        <div className="rounded-2xl border border-line bg-surface">
          <button type="button" onClick={() => setShowResults((v) => !v)} aria-expanded={showResults} className="flex w-full items-center justify-between px-4 py-3 text-[13.5px] font-semibold text-ink">
            What&apos;s working: by message, platform and category
            <ChevronDown size={16} className={`transition-transform ${showResults ? "rotate-180" : ""}`} />
          </button>
          {showResults && (
            <div className="grid gap-4 border-t border-line p-4 lg:grid-cols-3">
              <Breakdown title="Message used" rows={data.results.byTemplate} />
              <Breakdown title="Platform" rows={data.results.byPlatform.map((row) => ({ ...row, key: platformLabel(row.key) }))} />
              <Breakdown title="Category" rows={data.results.byCategory} />
            </div>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPanel(panel === "add" ? null : "add")}
          className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-[13.5px] font-semibold text-white hover:brightness-110"
        >
          <Plus size={16} /> Add vendor
        </button>
        <button
          type="button"
          onClick={() => setPanel(panel === "import" ? null : "import")}
          className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[13.5px] font-semibold text-ink-2 hover:border-violet-300"
        >
          <FileUp size={16} /> Import CSV
        </button>
        <span className="flex-1" />
        <label className="flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-[12.5px] text-muted">
          Message
          <select value={templateId} onChange={(event) => chooseTemplate(event.target.value)} className="max-w-[160px] bg-transparent text-[13px] font-semibold text-ink outline-none">
            {active.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
            <option value="none">Just the link</option>
          </select>
        </label>
      </div>

      {panel === "add" && <AddLeadForm onClose={() => setPanel(null)} />}
      {panel === "import" && <ImportLeads onClose={() => setPanel(null)} />}

      {/* Filters */}
      <div className="grid gap-2 sm:grid-cols-[1fr_150px_160px_auto]">
        <label className="relative block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search handle, name, category, area, notes" className={`${fieldClass} pl-9`} aria-label="Search vendors" />
        </label>
        <select value={filters.platform ?? ""} onChange={(event) => set({ platform: (event.target.value || undefined) as LeadPlatform | undefined })} className={fieldClass} aria-label="Platform">
          <option value="">All platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <select value={filters.stage ?? ""} onChange={(event) => set({ stage: (event.target.value || undefined) as LeadStage | undefined })} className={fieldClass} aria-label="Stage">
          <option value="">Every stage</option>
          {STAGE_ORDER.map((stage) => (
            <option key={stage} value={stage}>
              {STAGES[stage].label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => set({ followUpDue: !filters.followUpDue })}
          aria-pressed={!!filters.followUpDue}
          className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-[13px] font-semibold ${
            filters.followUpDue ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200" : "border-line bg-surface text-ink-2"
          }`}
        >
          <BellRing size={14} /> Follow-ups due{data?.results.followUpsDue ? ` (${data.results.followUpsDue})` : ""}
        </button>
      </div>

      {/* The list */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      ) : !data?.leads.length ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface-sunken px-8 py-14 text-center">
          <Users className="mx-auto h-8 w-8 text-faint" strokeWidth={1.5} />
          <p className="mt-3 text-[14px] font-semibold text-ink">{data?.results.funnel.leads ? "No vendors match" : "No vendors yet"}</p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] text-muted">
            {data?.results.funnel.leads
              ? "Try another search or filter."
              : "Find vendors on Instagram, TikTok or Nairaland, paste their profile link here, then message them one by one with their personal invite link."}
          </p>
        </div>
      ) : (
        <>
          <p className="text-[12.5px] text-muted">
            {data.total} vendor{data.total === 1 ? "" : "s"}
            {template ? ` · "Copy message" uses "${template.name}"` : ""}
          </p>
          <ul className="space-y-3">
            {data.leads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} template={template} />
            ))}
          </ul>
          {data.pages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={data.page <= 1}
                onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) - 1 }))}
                className="h-10 rounded-xl border border-line px-4 text-[13px] font-semibold text-ink-2 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-[13px] text-muted">
                Page {data.page} of {data.pages}
              </span>
              <button
                type="button"
                disabled={data.page >= data.pages}
                onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))}
                className="h-10 rounded-xl border border-line px-4 text-[13px] font-semibold text-ink-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Breakdown({ title, rows }: { title: string; rows: (Funnel & { key: string })[] }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-subtle">{title}</p>
      {rows.length === 0 ? (
        <p className="mt-2 text-[12.5px] text-muted">Nothing yet.</p>
      ) : (
        <table className="mt-2 w-full text-left text-[12.5px]">
          <thead>
            <tr className="text-subtle">
              <th className="py-1 font-medium" />
              <th className="py-1 text-right font-medium">Sent</th>
              <th className="py-1 text-right font-medium">Joined</th>
              <th className="py-1 text-right font-medium">Rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 8).map((row) => (
              <tr key={row.key} className="border-t border-line-soft">
                <td className="max-w-0 truncate py-1.5 pr-2 font-medium text-ink">{row.key}</td>
                <td className="py-1.5 text-right font-[family-name:var(--font-mono)] text-ink-2">{row.messaged}</td>
                <td className="py-1.5 text-right font-[family-name:var(--font-mono)] text-ink-2">{row.joined}</td>
                <td className="py-1.5 text-right font-[family-name:var(--font-mono)] text-ink-2">{row.messaged ? `${Math.round((row.joined / row.messaged) * 100)}%` : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
