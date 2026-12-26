import type { Metadata } from "next";

export const SITE_NAME = "GAP VoicePilot";
export const DEFAULT_SITE_URL = "https://voice.getaipilot.online";

export interface PublishedPlanForSeo {
  id: string;
  name: string;
  priceMonthly: number;
  includedCredits: number;
  description: string;
}

/**
 * Resolves the canonical public origin for metadataBase, canonical links, robots.txt, and sitemap.xml.
 * Falls back to the production origin when local env points to localhost so canonicals never emit localhost.
 */
export function getCanonicalSiteUrl(): string {
  const candidate =
    process.env.NEXT_PUBLIC_MAIN_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "";

  if (
    candidate &&
    /^https?:\/\//i.test(candidate) &&
    !/localhost|127\.0\.0\.1|192\.168\./i.test(candidate)
  ) {
    return candidate.replace(/\/+$/, "");
  }

  return DEFAULT_SITE_URL;
}

export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export const OFFICIAL_SAME_AS_URLS = [
  "https://getaipilot.in/",
  "https://www.linkedin.com/company/getaipilot/",
  "https://www.youtube.com/@getaipilot",
  "https://www.instagram.com/getaipilot/",
] as const;

export function buildOrganizationSchema(siteUrl = getCanonicalSiteUrl()) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    email: "support@getaipilot.com",
    description:
      "Realtime AI voice agent and telephony platform built for Hindi, English, and Hinglish business phone calls.",
    areaServed: "IN",
    parentOrganization: {
      "@type": "Organization",
      name: "GetAIPilot",
      url: "https://getaipilot.in/",
    },
    sameAs: [...OFFICIAL_SAME_AS_URLS],
  };
}

/**
 * Emits SoftwareApplication JSON-LD. Includes AggregateOffer ONLY when verified
 * live published plans are provided, preventing stale or fabricated pricing claims.
 */
export function buildSoftwareApplicationSchema(
  siteUrl = getCanonicalSiteUrl(),
  publishedPlans: PublishedPlanForSeo[] = []
) {
  const paidPlans = publishedPlans.filter((p) => Number.isFinite(p.priceMonthly) && p.priceMonthly > 0);
  const prices = paidPlans.map((p) => p.priceMonthly);

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: siteUrl,
    description:
      "Build, deploy, and manage AI phone agents for sales qualification, appointment booking, customer support, and automated campaigns in Hindi, English, and Hinglish.",
    ...(prices.length > 0
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: String(Math.min(...prices)),
            highPrice: String(Math.max(...prices)),
            offerCount: String(paidPlans.length),
          },
        }
      : {}),
  };
}

/**
 * Matches the exact FAQ items rendered on the homepage (apps/web/app/page.tsx).
 */
export const HOME_FAQS = [
  {
    question: "Can I test VoicePilot without a custom setup?",
    answer:
      "Yes. The public landing page stays open, and the dashboard flow lets you configure agents, phone numbers, campaigns, and call tests when you are ready.",
  },
  {
    question: "What makes the voice experience feel fast?",
    answer:
      "The product is organized around a realtime speech-to-reasoning-to-speech loop, with live call state visible instead of hidden behind batch jobs.",
  },
  {
    question: "Does it support Indian language workflows?",
    answer:
      "Yes. The homepage and product copy center Hindi, English, and Hinglish use cases for sales, support, and local business calls.",
  },
  {
    question: "Can I connect real business numbers?",
    answer:
      "Yes. The dashboard includes phone-number and campaign areas so teams can connect numbers and run inbound or outbound workflows.",
  },
] as const;

export function buildHomeFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * Builds Service + OfferCatalog JSON-LD strictly from verified published plans fetched from Supabase.
 * Uses Service instead of e-commerce Product so Google does not flag SaaS subscriptions with
 * physical Merchant Listings warnings (shippingDetails, hasMerchantReturnPolicy, product image).
 * Returns null when no verified live plans are available so inaccurate prices are never published.
 */
export function buildPricingOffersSchema(
  siteUrl = getCanonicalSiteUrl(),
  publishedPlans: PublishedPlanForSeo[] = []
) {
  const paidPlans = publishedPlans.filter((p) => Number.isFinite(p.priceMonthly) && p.priceMonthly > 0);
  if (paidPlans.length === 0) {
    return null;
  }

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${SITE_NAME} Calling Plans`,
    serviceType: "AI Voice Agent & Automated Phone Calling Platform",
    description:
      "Transparent monthly AI calling minute plans for Hindi, English, and Hinglish voice agents.",
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl,
    },
    areaServed: "IN",
    url: `${siteUrl}/pricing`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${SITE_NAME} Monthly Calling Plans`,
      itemListElement: paidPlans.map((plan) => ({
        "@type": "Offer",
        name: plan.name,
        description: plan.description,
        price: String(plan.priceMonthly),
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: `${siteUrl}/pricing`,
      })),
    },
  };
}

export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
  siteUrl = getCanonicalSiteUrl()
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}
