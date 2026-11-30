import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock3 } from "lucide-react";

import NestlyMark from "@/src/components/ui/nestly-mark";
import LegalBackLink from "@/src/components/legal/legal-back-link";
import { jsonLd } from "@/src/lib/server-api";
import { OG_BASE, OG_IMAGE, SITE_NAME, SITE_URL } from "@/src/lib/site";
import { ARTICLES, findArticle, formatArticleDate } from "../articles";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = findArticle((await params).slug);
  if (!article) return { title: "Article" };
  const url = `/blog/${article.slug}`;
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: url },
    openGraph: {
      ...OG_BASE,
      type: "article",
      title: article.title,
      description: article.description,
      url,
      images: [OG_IMAGE],
      publishedTime: article.published,
      modifiedTime: article.updated ?? article.published,
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.description, images: [OG_IMAGE.url] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = findArticle((await params).slug);
  if (!article) notFound();

  const url = `${SITE_URL}/blog/${article.slug}`;
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.description,
      datePublished: article.published,
      dateModified: article.updated ?? article.published,
      mainEntityOfPage: url,
      image: `${SITE_URL}${OG_IMAGE.url}`,
      author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon.png` } },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 2, name: article.title, item: url },
      ],
    },
  ];
  const others = ARTICLES.filter((other) => other.slug !== article.slug).slice(0, 3);

  return (
    <main className="min-h-screen bg-canvas px-4 pb-24 pt-24 sm:pt-28">
      {structured.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(item) }} />
      ))}
      <article className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <LegalBackLink />
          <Link href="/" className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
            <NestlyMark size={26} /> Nestly
          </Link>
        </div>

        <nav aria-label="Breadcrumb" className="mt-8 text-[12.5px] text-muted">
          <Link href="/blog" className="font-semibold text-violet-700 hover:underline dark:text-violet-300">
            Blog
          </Link>{" "}
          · For {article.audience.toLowerCase()}
        </nav>
        <h1 className="mt-3 font-[family-name:var(--font-fraunces)] text-[32px] leading-tight text-ink sm:text-[42px]">{article.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
          <time dateTime={article.updated ?? article.published}>{formatArticleDate(article.updated ?? article.published)}</time>
          <span className="inline-flex items-center gap-1">
            <Clock3 size={13} /> {article.minutes} min read
          </span>
        </p>

        <div className="mt-6 space-y-4 text-[16px] leading-relaxed text-ink-2">{article.intro}</div>

        <div className="mt-8 space-y-9">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-[family-name:var(--font-fraunces)] text-[23px] leading-snug text-ink sm:text-[26px]">{section.heading}</h2>
              <div className="mt-3 space-y-3 text-[15.5px] leading-relaxed text-ink-2">{section.body}</div>
            </section>
          ))}
        </div>

        <section className="mt-12 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-[family-name:var(--font-fraunces)] text-[22px] text-ink">Common questions</h2>
          <div className="mt-3 divide-y divide-line">
            {article.faqs.map((faq) => (
              <details key={faq.q} className="group py-3">
                <summary className="cursor-pointer list-none text-[15px] font-semibold text-ink marker:hidden">
                  <span className="mr-2 inline-block text-violet-600 transition-transform group-open:rotate-90">›</span>
                  {faq.q}
                </summary>
                <p className="mt-2 pl-5 text-[14.5px] leading-relaxed text-ink-2">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] font-medium leading-relaxed">{article.cta.text}</p>
          <Link
            href={article.cta.href}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-5 text-[14px] font-semibold text-violet-700 transition hover:bg-violet-50"
          >
            {article.cta.label} <ArrowRight size={16} />
          </Link>
        </div>

        {others.length > 0 && (
          <nav aria-label="More articles" className="mt-12">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-subtle">Keep reading</p>
            <div className="mt-3 grid gap-3">
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={`/blog/${other.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-violet-300 dark:hover:border-violet-500/40"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-ink">{other.title}</span>
                    <span className="block text-[12.5px] text-muted">
                      For {other.audience.toLowerCase()} · {other.minutes} min read
                    </span>
                  </span>
                  <ArrowRight size={17} className="shrink-0 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-violet-600" />
                </Link>
              ))}
            </div>
          </nav>
        )}
      </article>
    </main>
  );
}
