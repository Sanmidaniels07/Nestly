"use client";

import { useState } from "react";

import LeadsPanel from "./leads-panel";
import BuyerInvitesPanel from "./buyer-invites-panel";
import TemplatesPanel from "./templates-panel";

type View = "leads" | "buyers" | "templates";

const VIEWS: { id: View; label: string }[] = [
  { id: "leads", label: "Vendors we're inviting" },
  { id: "buyers", label: "Buyer invites" },
  { id: "templates", label: "Messages" },
];

// Admin -> Leads: grow the seller side by inviting vendors one by one.
// Every message is sent by an admin from their own account - nothing here
// contacts anyone.
export default function LeadsManager() {
  const [view, setView] = useState<View>("leads");
  return (
    <div className="space-y-5">
      <div className="flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Leads">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={`h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition-colors ${
              view === v.id ? "bg-violet-600 text-white" : "border border-line bg-surface text-ink-2 hover:border-violet-300"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      {view === "leads" && <LeadsPanel />}
      {view === "buyers" && <BuyerInvitesPanel />}
      {view === "templates" && <TemplatesPanel />}
    </div>
  );
}
