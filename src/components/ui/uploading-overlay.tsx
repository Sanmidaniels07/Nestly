import { Loader2 } from "lucide-react";

// Laid over a photo while it uploads: the picked photo stays visible,
// dimmed, with a spinner - so it's clear something is happening.
export default function UploadingOverlay({ label = "Uploading…", compact = false, className = "" }: { label?: string; compact?: boolean; className?: string }) {
  return (
    <span role="status" aria-live="polite" className={`absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/45 text-white backdrop-blur-[1px] ${className}`}>
      <Loader2 size={compact ? 20 : 22} className="animate-spin" />
      {compact ? <span className="sr-only">{label}</span> : <span className="text-[12px] font-semibold">{label}</span>}
    </span>
  );
}
