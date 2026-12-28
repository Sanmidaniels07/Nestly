"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Check, Copy, Loader2, Share2, Store, X } from "lucide-react";
import toast from "react-hot-toast";

import { WhatsAppIcon } from "@/src/components/ui/social-icons";
import { createVendorInvite } from "@/src/services/vendor-invite.services";
import { buyerInviteMessage, vendorInviteDisplay, vendorInviteUrl } from "@/src/lib/vendor-invite";
import { ApiErrorResponse } from "@/src/types/api";
import { VendorInvite } from "@/src/types/vendor-invite";

// "Invite your vendor": the buyer gets a personal link and a ready message,
// and sends it to their vendor themselves (WhatsApp, Instagram DM...).
// Nestly never messages the vendor.
export default function InviteVendorSheet({ onClose, existing }: { onClose: () => void; existing?: VendorInvite }) {
  const queryClient = useQueryClient();
  const [label, setLabel] = useState("");
  const [showName, setShowName] = useState(true);
  const [invite, setInvite] = useState<VendorInvite | undefined>(existing);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const { mutate: create, isPending } = useMutation({
    mutationFn: () => createVendorInvite({ vendorLabel: label.trim() || undefined, showName }),
    onSuccess: (response) => {
      setInvite(response.data);
      queryClient.invalidateQueries({ queryKey: ["vendor-invites", "me"] });
    },
    onError: (error) => toast.error((error as AxiosError<ApiErrorResponse>).response?.data?.message ?? "Couldn't make the link. Please try again."),
  });

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-vendor-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 id="invite-vendor-title" className="font-[family-name:var(--font-fraunces)] text-[20px] text-ink">
            Invite your vendor
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-2 transition-colors hover:text-ink"
          >
            <X size={19} />
          </button>
        </div>

        <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          {invite ? (
            <SendInvite invite={invite} />
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                create();
              }}
            >
              <p className="text-[13.5px] leading-relaxed text-ink-2">
                Buy from someone on Instagram, WhatsApp or TikTok? Send them a link to open a free Nestly shop - then you can pay them safely, with your
                money protected until your order arrives.
              </p>
              <label htmlFor="invite-label" className="mt-4 block text-[13px] font-semibold text-ink">
                Who is it for? <span className="font-medium text-subtle">(optional, just for you)</span>
              </label>
              <input
                id="invite-label"
                value={label}
                onChange={(event) => setLabel(event.target.value.slice(0, 80))}
                placeholder="e.g. @tolascakes or Tola's cakes"
                className="mt-1.5 h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-[16px] text-ink outline-none placeholder:text-subtle focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 sm:text-[14px]"
              />
              <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-2">
                <input
                  type="checkbox"
                  checked={showName}
                  onChange={(event) => setShowName(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-violet-600"
                />
                <span>Show my first name on their invite page (“Tola invited you”) - it makes the invite feel trusted.</span>
              </label>
              <button
                type="submit"
                disabled={isPending}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-[15px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                {isPending ? <Loader2 size={17} className="animate-spin" /> : <Store size={17} />}
                Get my invite link
              </button>
              <p className="mt-3 text-center text-[11.5px] text-subtle">You send it yourself - Nestly never messages your vendor.</p>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// The link and a message the buyer can edit, with one-tap ways to send it.
function SendInvite({ invite }: { invite: VendorInvite }) {
  const link = vendorInviteUrl(invite.path);
  const [message, setMessage] = useState(() => buyerInviteMessage(link));
  const [copied, setCopied] = useState<"link" | "message" | null>(null);
  const canShare = typeof navigator !== "undefined" && !!navigator.share;

  const copy = async (what: "link" | "message") => {
    try {
      await navigator.clipboard.writeText(what === "link" ? link : message);
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
      if (what === "message") toast.success("Copied - paste it in their DMs");
    } catch {
      toast.error("Couldn't copy - press and hold the text to copy it");
    }
  };

  // The message must still carry the link if they edited it away.
  const toSend = message.includes(link) ? message : `${message.trim()} ${link}`;

  return (
    <div>
      <p className="text-[13.5px] font-semibold text-ink">{invite.vendorLabel ? `Your link for ${invite.vendorLabel}` : "Your invite link"}</p>
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-surface-sunken p-1.5 pl-3.5">
        <p className="min-w-0 flex-1 select-all truncate font-mono text-[13px] text-ink">{vendorInviteDisplay(invite.path)}</p>
        <button
          type="button"
          onClick={() => copy("link")}
          aria-label={copied === "link" ? "Link copied" : "Copy invite link"}
          className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-violet-600 px-3.5 text-[13px] font-semibold text-white hover:bg-violet-700"
        >
          {copied === "link" ? <Check size={15} /> : <Copy size={15} />} {copied === "link" ? "Copied" : "Copy"}
        </button>
      </div>

      <label htmlFor="invite-message" className="mt-4 block text-[13px] font-semibold text-ink">
        Message <span className="font-medium text-subtle">(edit it if you like)</span>
      </label>
      <textarea
        id="invite-message"
        value={message}
        onChange={(event) => setMessage(event.target.value.slice(0, 1000))}
        rows={5}
        className="mt-1.5 block w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-3 text-[16px] leading-relaxed text-ink outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 sm:text-[14px]"
      />

      <div className={`mt-3 grid gap-2 ${canShare ? "grid-cols-3" : "grid-cols-2"}`}>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(toSend)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-[13px] font-semibold text-white hover:bg-emerald-700"
        >
          <WhatsAppIcon size={17} /> WhatsApp
        </a>
        <button
          type="button"
          onClick={() => copy("message")}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13px] font-semibold text-ink-2 hover:border-violet-300"
        >
          {copied === "message" ? <Check size={15} /> : <Copy size={15} />} {copied === "message" ? "Copied" : "Copy for DM"}
        </button>
        {canShare && (
          <button
            type="button"
            onClick={() => navigator.share?.({ text: toSend }).catch(() => undefined)}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13px] font-semibold text-ink-2 hover:border-violet-300"
          >
            <Share2 size={15} /> More
          </button>
        )}
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        For Instagram: tap <strong className="font-semibold text-ink-2">Copy for DM</strong>, then paste it in your chat with them.
      </p>
      <Link href="/marketplace/invites" className="mt-4 block text-center text-[13px] font-semibold text-violet-700 hover:underline dark:text-violet-300">
        See all my invites
      </Link>
    </div>
  );
}
