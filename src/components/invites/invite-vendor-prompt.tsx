"use client";

import { useState } from "react";
import { ChevronRight, Store } from "lucide-react";

import { useAuth } from "@/src/hooks/use-auth";
import InviteVendorSheet from "./invite-vendor-sheet";

// "Buying from an Instagram or WhatsApp vendor? Invite them." - a card (Me
// page) or a single line (order success, empty search). Signed-in only:
// invites belong to an account.
export default function InviteVendorPrompt({ variant = "card", text }: { variant?: "card" | "line"; text?: string }) {
  const { isAuthenticated, isHydrated } = useAuth();
  const [open, setOpen] = useState(false);
  if (!isHydrated || !isAuthenticated) return null;

  return (
    <>
      {variant === "card" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex w-full items-center gap-3.5 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-4 text-left transition hover:border-violet-300 dark:border-violet-500/30 dark:from-violet-500/10 dark:to-indigo-500/10"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
            <Store size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14.5px] font-semibold text-ink">Invite your vendor</span>
            <span className="block text-[12.5px] leading-snug text-muted">
              {text ?? "Buying from an Instagram or WhatsApp vendor? Get them on Nestly so you can pay them safely."}
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-violet-500 transition-transform group-hover:translate-x-0.5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-violet-700 hover:underline dark:text-violet-300"
        >
          <Store size={15} /> {text ?? "Invite your vendor to Nestly"}
        </button>
      )}
      {open && <InviteVendorSheet onClose={() => setOpen(false)} />}
    </>
  );
}
