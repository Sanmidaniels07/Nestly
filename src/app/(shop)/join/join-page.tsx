"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BadgePercent, KeyRound, Link2, Loader2, ShieldCheck, Sparkles, Store } from "lucide-react";

import NestlyMark from "@/src/components/ui/nestly-mark";
import { useAuth } from "@/src/hooks/use-auth";
import { useMySeller } from "@/src/hooks/use-my-seller";
import { getPublicVendorInvite } from "@/src/services/vendor-invite.services";

const SELL_PATH = "/marketplace/sell";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Customers pay without fear",
    body: "They pay through a secure checkout by card, transfer or USSD - no more “pay first” arguments in your DMs.",
  },
  {
    icon: KeyRound,
    title: "A delivery code protects you too",
    body: "Your customer gives your rider a 6-digit code when the order arrives. That's your proof it was delivered.",
  },
  {
    icon: BadgePercent,
    title: "Free to open",
    body: "No fee to join or list products. Nestly only takes a small commission when you sell.",
  },
  {
    icon: Link2,
    title: "Your own shop link",
    body: "nestlyapp.site/your-shop - for your Instagram bio and WhatsApp status. Customers see everything and pay in one go.",
  },
];

const STEPS = ["Name your shop", "Add products from your photos", "Share your link and start getting paid orders"];

export default function JoinPage() {
  const code = (useSearchParams().get("invite") ?? "").trim().toUpperCase();
  const { isAuthenticated, isHydrated } = useAuth();

  const { data: invite, isError } = useQuery({
    queryKey: ["vendor-invite", code],
    queryFn: () => getPublicVendorInvite(code),
    select: (response) => response.data,
    enabled: /^[A-Z0-9]{4,20}$/.test(code),
    retry: false,
  });

  const heading = invite?.inviterFirstName
    ? `${invite.inviterFirstName} wants to buy from you on Nestly`
    : invite?.from === "CUSTOMER"
      ? "One of your customers wants to buy from you on Nestly"
      : "Sell on Nestly";

  return (
    <main className="mx-auto max-w-2xl px-1 pb-20 pt-4 sm:pt-8">
      <section className="overflow-hidden rounded-[28px] border border-line bg-surface">
        <div className="bg-gradient-to-br from-violet-600 via-violet-600 to-indigo-600 px-6 pb-8 pt-7 text-white sm:px-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold">
            <Sparkles size={13} /> {invite?.from === "NESTLY" ? "An invitation from the Nestly team" : "You've been invited"}
          </p>
          <h1 className="mt-4 font-[family-name:var(--font-fraunces)] text-[30px] leading-tight sm:text-[38px]">{heading}</h1>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/85">
            Customers pay through a secure checkout, and you get paid once they receive their order. It takes about 2 minutes to open your shop.
          </p>
          {isError && (
            <p className="mt-3 rounded-xl bg-white/15 px-3.5 py-2 text-[13px]">This invite link has expired - but you can still open your shop below.</p>
          )}
        </div>

        <div className="px-6 py-6 sm:px-8">
          <JoinActions isHydrated={isHydrated} isAuthenticated={isAuthenticated} />
        </div>
      </section>

      <section className="mt-5 grid gap-3 sm:grid-cols-2">
        {BENEFITS.map((benefit) => (
          <div key={benefit.title} className="rounded-2xl border border-line bg-surface p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
              <benefit.icon size={19} />
            </span>
            <p className="mt-3 text-[14.5px] font-semibold text-ink">{benefit.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{benefit.body}</p>
          </div>
        ))}
      </section>

      <section className="mt-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-[family-name:var(--font-fraunces)] text-[21px] text-ink">How it works</h2>
        <ol className="mt-3 space-y-2.5">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-[14px] text-ink-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[12.5px] font-bold text-white">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[12.5px] leading-relaxed text-muted">
          Want to know more first? Read the{" "}
          <Link href="/guides/sellers" className="font-semibold text-violet-700 hover:underline dark:text-violet-300">
            seller guide
          </Link>
          .
        </p>
      </section>

      <p className="mt-6 flex items-center justify-center gap-2 text-[12px] text-subtle">
        <NestlyMark size={18} /> Nestly - where social commerce gets paid and protected
      </p>
    </main>
  );
}

// What to do next depends on whether they're signed in and already sell.
function JoinActions({ isHydrated, isAuthenticated }: { isHydrated: boolean; isAuthenticated: boolean }) {
  if (!isHydrated) {
    return (
      <div className="flex h-12 items-center justify-center">
        <Loader2 size={20} className="animate-spin text-violet-600" />
      </div>
    );
  }
  if (isAuthenticated) return <SignedInActions />;

  const returnTo = encodeURIComponent(SELL_PATH);
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <Link
        href={`/signup?returnTo=${returnTo}`}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r sm:flex-1 from-violet-600 to-indigo-600 px-5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(91,33,182,0.7)] transition hover:brightness-110"
      >
        Open my shop - it&apos;s free <ArrowRight size={17} />
      </Link>
      <Link
        href={`/login?returnTo=${returnTo}`}
        className="flex h-12 items-center justify-center rounded-xl border border-line px-5 text-[14px] font-semibold text-ink-2 transition hover:border-violet-300 hover:text-violet-700 dark:hover:border-violet-500/40 dark:hover:text-violet-300"
      >
        I have an account
      </Link>
    </div>
  );
}

function SignedInActions() {
  const { data: seller, isLoading } = useMySeller();
  if (isLoading) {
    return (
      <div className="flex h-12 items-center justify-center">
        <Loader2 size={20} className="animate-spin text-violet-600" />
      </div>
    );
  }
  if (seller?.store) {
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[14px] text-ink-2">
          You already have a shop: <strong className="font-semibold text-ink">{seller.store.name}</strong>
        </p>
        <Link
          href="/settings/marketplace"
          className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-[14px] font-semibold text-white hover:bg-violet-700"
        >
          <Store size={16} /> Go to Seller Hub
        </Link>
      </div>
    );
  }
  return (
    <Link
      href={SELL_PATH}
      className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(91,33,182,0.7)] transition hover:brightness-110"
    >
      Open my shop - it&apos;s free <ArrowRight size={17} />
    </Link>
  );
}
