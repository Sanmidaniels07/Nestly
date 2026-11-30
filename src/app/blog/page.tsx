import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import NestlyMark from "@/src/components/ui/nestly-mark";
import { OG_BASE, OG_IMAGE } from "@/src/lib/site";
import { ARTICLES, formatArticleDate } from "./articles";

export const metadata: Metadata = {
  title: "Blog - shopping and selling safely online in Nigeria",
  description: "Practical advice for buying from and selling to people online in Nigeria: avoiding scams, paying vendors safely, and building trust as a seller.",
  alternates: { canonical: "/blog" },
  openGraph: { ...OG_BASE, title: "The Nestly blog", url: "/blog", images: [OG_IMAGE] },
};

export default function BlogPage() {
  const articles = [...ARTICLES].sort((a, b) => (b.updated ?? b.published).localeCompare(a.updated ?? a.published));
  return (
    <main className="min-h-screen bg-canvas px-4 pb-24 pt-24 sm:pt-28">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-end gap-3">
          <Link href="/" className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
            <NestlyMark size={26} /> Nestly
          </Link>
        </div>

        <h1 className="mt-8 font-[family-name:var(--font-fraunces)] text-[38px] leading-tight text-ink sm:text-[46px]">Shop and sell safely online</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
          Straight answers for buying from - and selling to - people online in Nigeria. For how Nestly itself works, see the{" "}
          <Link href="/guides" className="font-semibold text-violet-700 hover:underline dark:text-violet-300">
            guides
          </Link>
          .
        </p>

        <div className="mt-8 grid gap-3">
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-violet-300 dark:hover:border-violet-500/40"
            >
              <span className="min-w-0 flex-1">
                <span className="text-[11.5px] font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-400">For {article.audience.toLowerCase()}</span>
                <span className="mt-1 block text-[17px] font-semibold leading-snug text-ink">{article.title}</span>
                <span className="mt-1 block text-[13.5px] leading-relaxed text-muted">{article.description}</span>
                <span className="mt-2 block text-[12px] text-subtle">
                  {formatArticleDate(article.updated ?? article.published)} · {article.minutes} min read
                </span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-violet-600" />
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
