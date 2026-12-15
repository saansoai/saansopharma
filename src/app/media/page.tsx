import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  DEFAULT_OG_IMAGE,
  ID,
  SITE_URL,
  breadcrumbSchema,
  graph,
  insightsListSchema,
} from "@/content/schema";
import { JsonLd } from "@/components/JsonLd";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollReveal } from "@/components/ScrollReveal";
import { DynamicInteractiveBackground } from "@/components/DynamicInteractiveBackground";
import { articles } from "@/content/site";

export const metadata: Metadata = {
  title: "Media",
  description:
    "Saanso Pharma in the field — CPHI India, TOSACON, AP APICON, and on-site at Eluru. Latest blogs, clinical notes and company news.",
  keywords: [
    "Saanso Pharma news",
    "Saanso Pharma media",
    "CPHI India",
    "TOSACON 2025",
    "AP APICON",
    "pharmaceutical industry insights India",
  ],
  alternates: { canonical: "/media" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/media`,
    title: "Saanso Pharma — Media",
    description:
      "Conference floors, clinical forums and on-site at Eluru, plus our research articles, clinical notes and company news.",
    images: [DEFAULT_OG_IMAGE],
  },
};

/**
 * Page-scoped graph. This page is the Insights hub, so it carries the article
 * list that used to sit on the homepage — `insightsListSchema` is defined once
 * in `schema.ts` and referenced by `@id` rather than restated here.
 */
const mediaGraph = graph(
  {
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/media#webpage`,
    url: `${SITE_URL}/media`,
    name: "Saanso Pharma — Media",
    description: metadata.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": ID.website },
    about: { "@id": ID.organisation },
    mainEntity: { "@id": insightsListSchema["@id"] },
  },
  insightsListSchema,
  breadcrumbSchema([{ name: "Media", path: "/media" }]),
);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Photos for the gallery — add more objects here when new images arrive. */
const galleryPhotos = [
  {
    src: "/images/team/cphi-india.jpg",
    alt: "The Saanso Pharma team at CPHI India",
    caption: "The Saanso Team · CPHI India",
    event: "CPHI India",
  },
  // More photos can be added here
] as const;

const eventTags = ["CPHI India", "TOSACON 2025", "AP APICON"] as const;

export default function MediaPage() {
  const features = articles.filter((a) => a.image);
  const notes = articles.filter((a) => !a.image);

  return (
    <>
      <JsonLd data={mediaGraph} />
      <ScrollReveal />
      <DynamicInteractiveBackground />
      <Header />
      <main className="flex-1">

        {/* ── Hero ── */}
        <section className="relative overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-20">
          <div className="relative mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
            <span className="eyebrow" data-reveal>
              Media
            </span>
            <h1
              className="mt-4 max-w-3xl font-display text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-ink-950"
              data-reveal
              style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
            >
              Where we show up,<br />
              and what we say.
            </h1>
            <p
              className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600 font-medium"
              data-reveal
              style={{ "--reveal-delay": "140ms" } as React.CSSProperties}
            >
              Conference floors, clinical forums, and on-site at Eluru — plus our
              latest research articles, clinical notes and company news.
            </p>
          </div>
        </section>

        {/* ── On the Ground / Gallery ── */}
        <section className="relative py-12 lg:py-16 bg-gradient-to-b from-white to-sky-50/60 border-t border-slate-200/60">
          <div className="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-2 mb-2" data-reveal>
              <span className="h-0.5 w-6 bg-blue-600 rounded-full" />
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                On the Ground · Media
              </span>
            </div>

            <div className="grid gap-10 lg:grid-cols-12 lg:items-start mt-6">
              {/* Text */}
              <div className="lg:col-span-5" data-reveal>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-ink-950">
                  We turn up in person.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-700 font-medium">
                  Distributors, prescribers and partners meet the people who make
                  the product — at CPHI, across national medical conferences, and
                  on-site at our Eluru facility.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {eventTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-sky-100/80 px-3 py-1 text-xs font-semibold text-sky-900 ring-1 ring-sky-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="mt-6 text-xs text-slate-500 leading-relaxed">
                  More photos coming soon — check back after each event for
                  updated galleries from the field.
                </p>
              </div>

              {/* Gallery grid */}
              <div className="lg:col-span-7" data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {galleryPhotos.map((photo) => (
                    <div
                      key={photo.src}
                      className="relative group aspect-16/10 overflow-hidden rounded-2xl border-2 border-sky-100 bg-sky-50 shadow-lg"
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute bottom-3 left-3 rounded-full bg-black/60 backdrop-blur-md px-3.5 py-1 text-[0.6875rem] font-semibold text-white tracking-wide shadow-sm border border-white/20">
                        {photo.caption}
                      </div>
                    </div>
                  ))}

                  {/* Placeholder card for upcoming photos */}
                  <div className="relative flex items-center justify-center aspect-16/10 overflow-hidden rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/60">
                    <div className="text-center px-4">
                      <svg
                        viewBox="0 0 24 24"
                        className="mx-auto h-8 w-8 text-sky-300"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 19.5h16.5M13.5 3.75h.008v.008H13.5V3.75z"
                        />
                      </svg>
                      <p className="mt-2 text-xs font-medium text-sky-600">
                        More photos arriving soon
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Blogs & News ── */}
        <section className="relative overflow-hidden py-12 lg:py-16 bg-gradient-to-b from-sky-50/50 via-white to-slate-50 border-t border-slate-200/80">
          <div className="relative mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">

            {/* Section Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow" data-reveal>
                  Insights &amp; News
                </span>
                <h2
                  className="mt-3 max-w-2xl font-display text-2xl sm:text-3xl lg:text-4xl font-normal text-ink-950 tracking-tight"
                  data-reveal
                  style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
                >
                  Research, updates &amp; clinical notes.
                </h2>
              </div>
              <p className="max-w-md text-xs sm:text-sm text-slate-600 font-medium sm:pb-1" data-reveal>
                Discover our latest research documents, conference keynotes, and clinical division launches.
              </p>
            </div>

            {/* Feature Articles Grid */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {features.map((article, i) => (
                <Link
                  key={article.slug}
                  href={`/insights/${article.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/90 shadow-md shadow-sky-950/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-sky-400"
                  data-reveal
                  style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
                >
                  <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
                    <Image
                      src={article.image!}
                      alt={article.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[0.625rem] font-bold text-sky-900 uppercase tracking-wider">
                        {article.category}
                      </span>
                      <span className="text-[0.625rem] font-semibold text-slate-400">·</span>
                      <time dateTime={article.date} className="numeric text-[0.625rem] font-semibold text-slate-500">
                        {formatDate(article.date)}
                      </time>
                      <span className="text-[0.625rem] font-semibold text-slate-400">·</span>
                      <span className="text-[0.625rem] font-semibold text-slate-500">{article.readingTime}</span>
                    </div>

                    <h3 className="mt-2.5 font-display text-base sm:text-lg leading-snug tracking-tight text-ink-950 font-medium group-hover:text-sky-700 transition-colors line-clamp-2">
                      {article.title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-slate-600 font-sans line-clamp-2">
                      {article.excerpt}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-bold text-sky-700 group-hover:text-sky-900">
                      <span>Read Article</span>
                      <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current transition-transform duration-300 group-hover:translate-x-1">
                        <path d="M4 8h8M9 5l3 3-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Structured "From Saanso" News */}
            <div className="mt-10 lg:mt-12" data-reveal>
              <div className="flex items-center gap-2 mb-4">
                <span className="eyebrow">From Saanso</span>
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {notes.map((article, i) => (
                  <Link
                    key={article.slug}
                    href={`/insights/${article.slug}`}
                    className="group flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/90 hover:bg-sky-50/80 ring-1 ring-slate-200/80 hover:ring-sky-300 shadow-sm transition-all duration-300"
                    style={{ "--reveal-delay": `${i * 70}ms` } as React.CSSProperties}
                  >
                    <div className="min-w-0 flex-1">
                      <time
                        dateTime={article.date}
                        className="numeric text-[0.6875rem] font-bold text-sky-700 block mb-1"
                      >
                        {formatDate(article.date)}
                      </time>
                      <h3 className="font-display text-sm sm:text-base leading-snug font-medium text-ink-950 group-hover:text-sky-800 transition-colors line-clamp-1">
                        {article.title}
                      </h3>
                    </div>

                    <span className="shrink-0 flex items-center justify-center h-7 w-7 rounded-full bg-sky-100/70 text-sky-700 ring-1 ring-sky-200/60 group-hover:bg-sky-600 group-hover:text-white transition-all">
                      <svg viewBox="0 0 16 16" className="h-3 w-3">
                        <path
                          d="M4 8h8M9 5l3 3-3 3"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
