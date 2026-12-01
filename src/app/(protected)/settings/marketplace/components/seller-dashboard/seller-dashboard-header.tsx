"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, Copy, Share2, X } from "lucide-react";
import toast from "react-hot-toast";

import { useMySeller } from "@/src/hooks/use-my-seller";
import { useMyStore } from "@/src/hooks/use-my-store";
import { useMyReferrals } from "@/src/hooks/use-my-referrals";
import { displayUrl, storeShareUrl } from "@/src/lib/store-link";
import { shareLinks } from "@/src/lib/social";
import { FacebookIcon, WhatsAppIcon, XIcon } from "@/src/components/ui/social-icons";

// Short, so the five sections sit near the top of the screen - with Share
// right by the store's name, since sharing the link is how sellers bring
// buyers in. It opens a small sheet with the store link to copy and quick
// posts; the story image, QR code and rewards are on Home.
export default function SellerDashboardHeader() {
  const { data: seller } = useMySeller();
  const [sharing, setSharing] = useState(false);
  const canShare = seller?.status === "APPROVED" && !!seller.store && !seller.store.isSuspended;

  return (
    <section className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.3em] text-violet-600 dark:text-violet-400">
          Seller Hub
        </p>
        <h1 className="mt-1 truncate font-[family-name:var(--font-fraunces)] text-[28px] leading-tight text-ink sm:text-[36px]">
          {seller?.store?.name ?? "Your shop"}
        </h1>
      </div>
      {canShare && (
        <button
          type="button"
          onClick={() => setSharing(true)}
          aria-haspopup="dialog"
          className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-[14px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(91,33,182,0.7)] transition hover:brightness-110 active:scale-[0.98]"
        >
          <Share2 size={17} /> Share
        </button>
      )}
      {sharing && <ShareSheet onClose={() => setSharing(false)} />}
    </section>
  );
}

function ShareSheet({ onClose }: { onClose: () => void }) {
  const { data: store } = useMyStore();
  const { data: referrals } = useMyReferrals(!!store);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // Keep the page behind still while the sheet is open.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  // The short link (nestlyapp.site/{slug}), with the store's referral code
  // so buyers who join through it count as this seller's.
  const url = store ? storeShareUrl(store.slug, referrals?.code) : "";
  const message = store ? `Shop ${store.name} on Nestly - order securely with Paystack and get it delivered:` : "";
  const links = shareLinks(url, message);
  const canNativeShare = typeof navigator !== "undefined" && !!navigator.share;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy - press and hold the link to copy it");
    }
  };

  const nativeShare = () => navigator.share?.({ title: store?.name, text: message, url }).catch(() => undefined);

  const pill =
    "flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13px] font-semibold text-ink-2 transition-colors hover:border-violet-300 dark:hover:border-violet-500/40";

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-store-title"
        onClick={(event) => event.stopPropagation()}
        // dvh: the screen as you see it (a phone's address bar showing), so
        // the top - and the close button - never sit off screen.
        className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl"
      >
        {/* Header stays put; only the body scrolls. */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 id="share-store-title" className="font-[family-name:var(--font-fraunces)] text-[20px] text-ink">
            Share your store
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
          <p className="text-[13px] leading-relaxed text-muted">Copy your store link and share it on your status, stories and bio.</p>

          {/* The link, with copy */}
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-surface-sunken p-1.5 pl-3.5">
            <p className="min-w-0 flex-1 select-all truncate font-mono text-[13px] text-ink" title={url}>
              {store ? displayUrl(url) : "Loading your link…"}
            </p>
            <button
              type="button"
              onClick={copy}
              disabled={!store}
              aria-label={copied ? "Link copied" : "Copy store link"}
              className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-violet-600 px-3.5 text-[13px] font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy"}
            </button>
          </div>

          {/* Quick posts */}
          {store && (
            <div className={`mt-3 grid gap-2 ${canNativeShare ? "grid-cols-4" : "grid-cols-3"}`}>
              <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={pill} aria-label="Share on WhatsApp">
                <WhatsAppIcon size={18} className="text-emerald-600" />
              </a>
              <a href={links.facebook} target="_blank" rel="noopener noreferrer" className={pill} aria-label="Share on Facebook">
                <FacebookIcon size={18} className="text-blue-600" />
              </a>
              <a href={links.x} target="_blank" rel="noopener noreferrer" className={pill} aria-label="Share on X">
                <XIcon size={16} className="text-ink" />
              </a>
              {canNativeShare && (
                <button type="button" onClick={nativeShare} className={pill} aria-label="More sharing options">
                  <Share2 size={17} />
                </button>
              )}
            </div>
          )}

          <Link
            href="/settings/marketplace#share-store"
            onClick={onClose}
            className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-surface-sunken px-3.5 py-3 text-[13px] font-semibold text-violet-700 hover:underline dark:text-violet-300"
          >
            Story image, QR code and referral rewards
            <ArrowRight size={16} className="shrink-0" />
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
