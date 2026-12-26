import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe2,
  MessageSquare,
  PhoneCall,
  Sparkles,
} from "@/components/ui/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { SolutionsFooter, SolutionsHeader } from "@/components/seo/SolutionsChrome";
import { buildBreadcrumbSchema, getCanonicalSiteUrl } from "@/lib/seo";
import {
  buildSolutionFaqSchema,
  buildSolutionServiceSchema,
  getAllSolutionSlugs,
  getSolutionBySlug,
  SEO_SOLUTIONS,
} from "@/lib/seoSolutions";

interface SolutionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllSolutionSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: SolutionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) {
    return {
      title: "Solution Not Found",
    };
  }

  return {
    title: solution.metaTitle,
    description: solution.metaDescription,
    keywords: solution.keywords,
    alternates: {
      canonical: `/solutions/${solution.slug}`,
    },
    openGraph: {
      title: `${solution.metaTitle} | GAP VoicePilot`,
      description: solution.metaDescription,
      url: `/solutions/${solution.slug}`,
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: solution.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${solution.metaTitle} | GAP VoicePilot`,
      description: solution.metaDescription,
      images: ["/opengraph-image"],
    },
  };
}

export default async function SolutionDetailPage({ params }: SolutionPageProps) {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);

  if (!solution) {
    notFound();
  }

  const siteUrl = getCanonicalSiteUrl();
  const breadcrumbSchema = buildBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Solutions", path: "/solutions" },
      { name: solution.shortTitle, path: `/solutions/${solution.slug}` },
    ],
    siteUrl
  );
  const serviceSchema = buildSolutionServiceSchema(solution, siteUrl);
  const faqSchema = buildSolutionFaqSchema(solution);

  const relatedSolutions = solution.relatedSlugs
    .map((relatedSlug) => SEO_SOLUTIONS.find((s) => s.slug === relatedSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-black font-sans selection:bg-block-lime selection:text-black">
      <JsonLd data={[breadcrumbSchema, serviceSchema, faqSchema]} />
      <SolutionsHeader />

      <main className="mx-auto max-w-[1380px] px-4 sm:px-8 pt-10 sm:pt-14 pb-20">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-xs text-black/55">
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <span>/</span>
          <Link href="/solutions" className="hover:text-black">
            Solutions
          </Link>
          <span>/</span>
          <span className="text-black font-semibold">{solution.shortTitle}</span>
        </nav>

        {/* Hero Section */}
        <section className="rounded-[32px] border border-black/10 bg-white p-7 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.05)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f7f6f0] px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-black/80">
              <Sparkles className="h-3.5 w-3.5 text-[#ff4b2f]" />
              {solution.badge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-black/70">
              <Globe2 className="h-3.5 w-3.5 text-black/50" />
              {solution.languages.join(" • ")}
            </span>
          </div>

          <h1 className="mt-5 max-w-4xl font-display text-4xl sm:text-6xl leading-[1.06] tracking-tight text-black">
            {solution.heroHeadline}
          </h1>

          <p className="mt-5 max-w-3xl text-base sm:text-lg text-black/70 leading-relaxed">
            {solution.heroSubheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              <PhoneCall className="h-4 w-4 text-[#ff4b2f]" />
              <span>Book a Personalized Demo</span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#f7f6f0]"
            >
              <span>See INR Calling Plans</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Key Highlights Strip */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-black/8 pt-7">
            {solution.highlights.map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl border border-black/8 ${solution.accentBg} p-5`}
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-black/55">
                  {item.label}
                </p>
                <p className="mt-1.5 text-xl font-bold tracking-tight text-black">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Challenges Solved */}
        <section className="mt-12" aria-labelledby="challenges-heading">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b2f]">
            WHY TEAMS AUTOMATE CALLS
          </p>
          <h2 id="challenges-heading" className="mt-2 font-display text-3xl sm:text-4xl text-black">
            Common phone bottlenecks GAP VoicePilot removes
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {solution.painPoints.map((point) => (
              <div
                key={point.title}
                className="rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.03)]"
              >
                <h3 className="text-lg font-bold tracking-tight text-black">{point.title}</h3>
                <p className="mt-2.5 text-sm text-black/70 leading-relaxed">{point.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Use Cases + Realistic Sample Call */}
        <section className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-[28px] border border-black/10 bg-white p-7 sm:p-9">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b2f]">
              AUTOMATED CAPABILITIES
            </p>
            <h2 className="mt-2 font-display text-3xl text-black">
              What your {solution.shortTitle} handles
            </h2>

            <div className="mt-6 space-y-5">
              {solution.useCases.map((useCase) => (
                <div
                  key={useCase.title}
                  className="rounded-2xl border border-black/8 bg-[#f7f6f0] p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4b2f]" />
                    <div>
                      <h3 className="text-base font-bold text-black">{useCase.title}</h3>
                      <p className="mt-1.5 text-sm text-black/70 leading-relaxed">
                        {useCase.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sample Call Dialogue */}
          <aside className="lg:col-span-5 rounded-[28px] border border-black/10 bg-black text-white p-7 sm:p-8">
            <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#ff4b2f]" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-white/85">
                  Sample Live Call Flow
                </span>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] text-white/80">
                {solution.sampleCall.languageLabel}
              </span>
            </div>

            <p className="mt-4 text-xs text-white/65">{solution.sampleCall.scenario}</p>

            <div className="mt-5 space-y-3.5">
              {solution.sampleCall.turns.map((turn, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl p-4 text-sm leading-relaxed ${
                    turn.speaker === "AI Agent"
                      ? "bg-white/10 text-white border border-white/10"
                      : "bg-[#ff4b2f]/15 text-white border border-[#ff4b2f]/30"
                  }`}
                >
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-white/60 mb-1">
                    {turn.speaker}
                  </p>
                  <p>{turn.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-white/15">
              <Link
                href="/demo"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ff4b2f] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Test a Live Call for Your Business</span>
              </Link>
            </div>
          </aside>
        </section>

        {/* 3-Step Workflow */}
        <section className="mt-12 rounded-[28px] border border-black/10 bg-white p-7 sm:p-10">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b2f]">
            DEPLOYMENT WORKFLOW
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl text-black">
            Go live in 3 straightforward steps
          </h2>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
            {solution.workflow.map((item) => (
              <div key={item.step} className="rounded-2xl border border-black/8 bg-[#f7f6f0] p-6">
                <span className="font-mono text-xs font-bold text-[#ff4b2f]">STEP {item.step}</span>
                <h3 className="mt-2 text-lg font-bold text-black">{item.title}</h3>
                <p className="mt-2 text-sm text-black/70 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Industry FAQs (Matches FAQPage JSON-LD 1:1) */}
        <section className="mt-12 rounded-[28px] border border-black/10 bg-white p-7 sm:p-10" aria-labelledby="solution-faq-heading">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff4b2f]">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h2 id="solution-faq-heading" className="mt-2 font-display text-3xl sm:text-4xl text-black">
            Questions about {solution.shortTitle}
          </h2>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
            {solution.faqs.map((faq) => (
              <div key={faq.question} className="rounded-2xl border border-black/8 bg-[#f7f6f0] p-6">
                <h3 className="text-base font-bold text-black">{faq.question}</h3>
                <p className="mt-2.5 text-sm text-black/70 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Solutions Internal Links */}
        <section className="mt-12" aria-labelledby="related-solutions-heading">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <h2 id="related-solutions-heading" className="font-display text-2xl sm:text-3xl text-black">
              Explore related AI voice solutions
            </h2>
            <Link
              href="/solutions"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-black hover:text-[#ff4b2f]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>View all industry solutions</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedSolutions.map((related) => (
              <Link
                key={related.slug}
                href={`/solutions/${related.slug}`}
                className="group rounded-[24px] border border-black/10 bg-white p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-black/50">
                  {related.badge}
                </span>
                <h3 className="mt-2 text-lg font-bold text-black group-hover:text-[#ff4b2f] transition-colors">
                  {related.shortTitle}
                </h3>
                <p className="mt-2 text-xs text-black/65 line-clamp-2 leading-relaxed">
                  {related.metaDescription}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SolutionsFooter />
    </div>
  );
}
