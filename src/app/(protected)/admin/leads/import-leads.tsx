"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileUp, Loader2, X } from "lucide-react";

import { parseCsv } from "@/src/lib/csv";
import { importLeads } from "@/src/services/vendor-invite.services";
import { LeadImportResult, LeadImportRow } from "@/src/types/vendor-invite";
import { apiError } from "./lead-ui";

// Column names people use for each field (lower-case, no spaces/_/-).
const COLUMNS: Record<keyof LeadImportRow, string[]> = {
  link: ["link", "url", "profile", "profilelink", "profileurl"],
  platform: ["platform", "site", "app"],
  handle: ["handle", "username", "user", "account", "phone", "number", "whatsapp"],
  name: ["name", "business", "businessname", "brand", "shop", "store"],
  category: ["category", "niche", "type", "sells"],
  state: ["state"],
  area: ["area", "lga", "city", "location"],
  foundWhere: ["foundwhere", "found", "source", "where", "hashtag"],
  notes: ["notes", "note", "comment", "comments"],
};

const toRows = (text: string): { rows: LeadImportRow[]; unknown: string[] } => {
  const [header = [], ...body] = parseCsv(text);
  const keys = header.map((cell) => {
    const name = cell.toLowerCase().replace(/[\s_-]/g, "");
    return (Object.keys(COLUMNS) as (keyof LeadImportRow)[]).find((key) => COLUMNS[key].includes(name)) ?? null;
  });
  const rows = body.map((cells) => {
    const row: LeadImportRow = {};
    keys.forEach((key, index) => {
      if (key && cells[index]) row[key] = cells[index].slice(0, key === "notes" ? 2000 : 300);
    });
    return row;
  });
  return { rows: rows.filter((row) => row.link || row.handle), unknown: header.filter((_, index) => !keys[index]) };
};

// Add many vendors from a spreadsheet saved as CSV. Duplicates and rows
// without a link/handle are skipped and listed.
export default function ImportLeads({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [parsed, setParsed] = useState<{ file: string; rows: LeadImportRow[]; unknown: string[] } | null>(null);
  const [result, setResult] = useState<LeadImportResult | null>(null);
  const [error, setError] = useState("");

  const { mutate, isPending } = useMutation({
    mutationFn: (rows: LeadImportRow[]) => importLeads(rows),
    onSuccess: (response) => {
      setResult(response.data);
      setParsed(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
    },
    onError: (err) => setError(apiError(err, "Couldn't import the file.")),
  });

  const read = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setResult(null);
    const { rows, unknown } = toRows(await file.text());
    if (!rows.length) return setError("No vendors found. The first row should be column names, e.g. link, name, category, state.");
    if (rows.length > 500) return setError(`That's ${rows.length} vendors - import up to 500 at a time.`);
    setParsed({ file: file.name, rows, unknown });
  };

  return (
    <div className="rounded-2xl border border-violet-200 bg-surface p-4 sm:p-5 dark:border-violet-500/30">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] font-semibold text-ink">Import from a spreadsheet</p>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-subtle hover:bg-surface-2 hover:text-ink">
          <X size={17} />
        </button>
      </div>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        Save your sheet as <strong className="font-semibold text-ink-2">CSV</strong>. The first row names the columns: <code className="text-[12px]">link</code> (or{" "}
        <code className="text-[12px]">platform</code> + <code className="text-[12px]">handle</code>), and optionally <code className="text-[12px]">name, category, state, area, found, notes</code>.
      </p>

      <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(event) => { read(event.target.files?.[0]); event.target.value = ""; }} />
      {!parsed && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-3 flex h-11 items-center gap-2 rounded-xl border border-dashed border-line-strong px-4 text-[13.5px] font-semibold text-violet-700 hover:border-violet-300 dark:text-violet-300"
        >
          <FileUp size={16} /> Choose CSV file
        </button>
      )}

      {parsed && (
        <div className="mt-3 rounded-xl bg-surface-sunken p-3.5 text-[13px]">
          <p className="text-ink">
            <strong className="font-semibold">{parsed.rows.length}</strong> vendor{parsed.rows.length === 1 ? "" : "s"} in {parsed.file}
          </p>
          {parsed.unknown.length > 0 && <p className="mt-1 text-muted">Ignored columns: {parsed.unknown.join(", ")}</p>}
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => mutate(parsed.rows)}
              className="flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-[13.5px] font-semibold text-white hover:bg-violet-700 disabled:opacity-60"
            >
              {isPending && <Loader2 size={15} className="animate-spin" />} Import {parsed.rows.length}
            </button>
            <button type="button" onClick={() => setParsed(null)} className="h-10 rounded-xl px-3 text-[13px] font-semibold text-muted hover:text-ink">
              Cancel
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-3 rounded-xl bg-emerald-50 p-3.5 text-[13px] text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          <p className="font-semibold">
            {result.added} vendor{result.added === 1 ? "" : "s"} added{result.skipped.length ? `, ${result.skipped.length} skipped` : ""}.
          </p>
          {result.skipped.length > 0 && (
            <ul className="mt-1.5 max-h-40 space-y-0.5 overflow-y-auto text-[12.5px]">
              {result.skipped.map((skip) => (
                <li key={`${skip.row}-${skip.reason}`}>
                  Row {skip.row}: {skip.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {error && <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
    </div>
  );
}
