import { AxiosError } from "axios";

import { ApiErrorResponse } from "@/src/types/api";
import { LeadPlatform, LeadStage } from "@/src/types/vendor-invite";

export const PLATFORMS: { id: LeadPlatform; label: string }[] = [
  { id: "INSTAGRAM", label: "Instagram" },
  { id: "TIKTOK", label: "TikTok" },
  { id: "WHATSAPP", label: "WhatsApp" },
  { id: "FACEBOOK", label: "Facebook" },
  { id: "X", label: "X" },
  { id: "NAIRALAND", label: "Nairaland" },
  { id: "OTHER", label: "Other" },
];

export const platformLabel = (platform: string) => PLATFORMS.find((p) => p.id === platform)?.label ?? platform;

// Each stage's label and colour (light + dark).
export const STAGES: Record<LeadStage, { label: string; tone: string }> = {
  FOUND: { label: "Found", tone: "bg-surface-2 text-ink-2" },
  MESSAGED: { label: "Messaged", tone: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300" },
  REPLIED: { label: "Replied", tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" },
  NOT_INTERESTED: { label: "Not interested", tone: "bg-surface-2 text-subtle" },
  SIGNED_UP: { label: "Signed up", tone: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300" },
  STORE_OPEN: { label: "Shop open", tone: "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200" },
  FIRST_SALE: { label: "Selling", tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" },
};

export const STAGE_ORDER: LeadStage[] = ["FOUND", "MESSAGED", "REPLIED", "SIGNED_UP", "STORE_OPEN", "FIRST_SALE", "NOT_INTERESTED"];

export const apiError = (error: unknown, fallback: string) => (error as AxiosError<ApiErrorResponse>).response?.data?.message ?? fallback;

/** A follow-up date picked as YYYY-MM-DD, due at 9am that day (local time). */
export const followUpIso = (day: string) => (day ? new Date(`${day}T09:00:00`).toISOString() : null);
export const followUpDay = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[16px] text-ink outline-none placeholder:text-subtle focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 sm:text-[14px]";
