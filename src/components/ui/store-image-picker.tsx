"use client";

import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";

import { useImageUpload } from "@/src/hooks/use-image-upload";
import UploadingOverlay from "./uploading-overlay";

/**
 * Logo / banner picker for a store (opening one, and Seller settings).
 * Uploads as soon as a photo is picked and shows it straight away, dimmed
 * with a spinner, until the upload finishes. If it fails, the previous photo
 * comes back (the upload hook shows the error).
 */
export default function StoreImagePicker({
  label,
  value,
  onUploaded,
  onBusyChange,
}: {
  label: string;
  value?: string;
  onUploaded: (url: string) => void;
  /** So the form can hold Save until the upload is done. */
  onBusyChange?: (busy: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  // Each picker has its own upload, so a logo and a banner can go at once.
  const { mutateAsync: upload } = useImageUpload();
  const [pending, setPending] = useState<string | null>(null);

  const pick = (file: File | undefined) => {
    if (!file) return;
    const local = URL.createObjectURL(file);
    setPending(local);
    onBusyChange?.(true);
    upload(file)
      .then(onUploaded)
      .catch(() => {})
      .finally(() => {
        setPending(null);
        onBusyChange?.(false);
        URL.revokeObjectURL(local);
      });
  };

  const shown = pending ?? value;

  return (
    <div>
      <label className="mb-2 block text-[13.5px] font-medium text-ink-2">{label}</label>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={!!pending}
        aria-busy={!!pending}
        className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-line-strong bg-surface-2 transition-colors hover:border-violet-400 disabled:cursor-wait"
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt={label} className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-subtle">
            <ImagePlus size={20} />
            <span className="text-[12px]">Upload</span>
          </div>
        )}
        {pending && <UploadingOverlay label={`Uploading ${label.toLowerCase()}…`} />}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = ""; // picking the same photo again still works
        }}
      />
    </div>
  );
}
