import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, PhoneCall, Sparkles } from "@/components/ui/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { SolutionsFooter, SolutionsHeader } from "@/components/seo/SolutionsChrome";
import { buildBreadcrumbSchema, getCanonicalSiteUrl, SITE_NAME } from "@/lib/seo";
import { SEO_SOLUTIONS } from "@/lib/seoSolutions";

export const metadata: Metadata = {
  title: "AI Voice Agent Solutions by Industry",
  description:
    "Explore industry-ready Hindi, English, and Hinglish AI calling agents for dental clinics, real estate, healthcare, car dealerships, coaching institutes, and Indian businesses.",
  alternates: {
    canonical: "/solutions",
  },
  openGraph: {
    title: "AI Voice Agent Solutions by Industry | GAP VoicePilot",
    description:
      "Deploy realtime AI phone agents tailored for Indian dental clinics, real estate, healthcare, automobile dealerships, and EdTech teams.",
    url: "/solutions",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "GAP VoicePilot Industry Solutions" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Voice Agent Solutions by Industry | GAP VoicePilot",
    description:
      "Deploy realtime AI phone agents tailored for Indian dental clinics, real estate, healthcare, automobile dealerships, and EdTech teams.",
    images: ["/opengraph-image"],
  },
};

export default function SolutionsHubPage() {
  const siteUrl = getCanonicalSiteUrl();
  const breadcrumbSchema = buildBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/solutions" },
    ],
    siteUrl
  );

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SITE_NAME} Industry AI Voice Agent Solutions`,
    description:
      "Industry-specific realtime AI voice agent solutions for Hindi, English, and Hinglish phone calls in India.",
    url: `${siteUrl}/solutions`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: SEO_SOLUTIONS.map((solution, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: solution.title,
        url: `${siteUrl}/solutions/${solution.slug}`,
      })),
    },
  };

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-black font-sans selection:bg-block-lime selection:text-black">
      <JsonLd data={[breadcrumbSchema, collectionSchema]} />
      <SolutionsHeader />

      <main className="mx-auto max-w-[1380px] px-4 sm:px-8 pt-10 sm:pt-14 pb-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 font-mono text-xs text-black/55">
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <span>/</span>
          <span className="text-black font-semibold">Solutions</span>
        </nav>

        {/* Hero */}
        <section className="rounded-[32px] border border-black/10 bg-white p-7 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#f7f6f0] px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-black/80">
            <Sparkles className="h-3.5 w-3.5 text-[#ff4b2f]" />
            <span>Industry AI Voice Solutions</span>
          </div>

          <h1 className="mt-5 max-w-4xl font-display text-4xl sm:text-6xl leading-[1.05] tracking-tight text-black">
            AI Phone Agents Built for Every High-Volume Indian Industry
          </h1>

          <p className="mt-5 max-w-2xl text-base sm:text-lg text-black/70 leading-relaxed">
            Every business handles different caller questions, booking steps, and regional language shifts. Explore how GAP VoicePilot automates inbound reception, instant lead qualification, and outbound reminders in natural Hindi, English, and Hinglish.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <PhoneCall className="h-4 w-4 text-[#ff4b2f]" />
              <span>Book a Live AI Demo</span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#f7f6f0]"
            >
              <span>View INR Pricing Plans</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Solutions Grid */}
        <section className="mt-12" aria-labelledby="solutions-grid-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b2f]">
                EXPLORE USE CASES
              </p>
              <h2
                id="solutions-grid-heading"
                className="mt-2 font-display text-3xl sm:text-4xl text-black"
              >
                Choose your industry workflow
              </h2>
            </div>
            <p className="text-sm text-black/65 max-w-md">
              Each blueprint covers real Indian caller workflows, sample Hinglish &amp; English conversations, and live call transfer handoffs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SEO_SOLUTIONS.map((solution) => (
              <article
                key={solution.slug}
                className="group flex flex-col justify-between rounded-[28px] border border-black/10 bg-white p-7 shadow-[0_12px_36px_rgba(0,0,0,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-black/10 bg-[#f7f6f0] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-black/80">
                      {solution.badge}
                    </span>
                    <Globe2 className="h-4 w-4 text-black/40" />
                  </div>

                  <h3 className="mt-5 text-xl font-bold tracking-tight text-black">
                    <Link
                      href={`/solutions/${solution.slug}`}
                      className="hover:text-[#ff4b2f] transition-colors"
                    >
                      {solution.shortTitle}
                    </Link>
                  </h3>

                  <p className="mt-3 text-sm text-black/70 leading-relaxed">
                    {solution.metaDescription}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-black/8 pt-4">
                    {solution.useCases.slice(0, 2).map((item) => (
                      <li key={item.title} className="flex items-start gap-2 text-xs text-black/80">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4b2f]" />
                        <span>{item.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-black/8">
                  <Link
                    href={`/solutions/${solution.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-black group-hover:text-[#ff4b2f] transition-colors"
                  >
                    <span>Explore {solution.shortTitle}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mt-14 rounded-[32px] bg-black text-white p-8 sm:p-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b2f]">
                LAUNCH IN MINUTES
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl text-white">
                Hear how GAP VoicePilot sounds for your exact business
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/75 leading-relaxed">
                Test realtime Hindi, English, and Hinglish voice responsiveness, explore our architecture, or review transparent INR minute plans.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-full bg-[#ff4b2f] px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              >
                <span>Schedule Live Demo</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/product"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <span>Product Architecture</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SolutionsFooter />
    </div>
  );
}
