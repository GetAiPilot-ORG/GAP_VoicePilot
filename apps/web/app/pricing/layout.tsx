import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbSchema,
  buildPricingOffersSchema,
  getCanonicalSiteUrl,
  SITE_NAME,
} from "@/lib/seo";
import { fetchPublishedPlansForSeo } from "@/lib/seoPlans";

export const metadata: Metadata = {
  title: "Pricing Plans — AI Calling Minutes in INR",
  description:
    "Explore transparent monthly AI phone agent pricing in INR with Hindi, English, and Hinglish calling minutes, live call transfer, and automated campaign workflows.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: `Pricing Plans — AI Calling Minutes in INR | ${SITE_NAME}`,
    description:
      "Simple monthly AI calling minute plans with zero setup fees for sales, support, and outbound voice campaigns.",
    url: "/pricing",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} Pricing` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Pricing Plans — AI Calling Minutes in INR | ${SITE_NAME}`,
    description:
      "Simple monthly AI calling minute plans with zero setup fees for sales, support, and outbound voice campaigns.",
    images: ["/opengraph-image"],
  },
};

export default async function PricingLayout({ children }: { children: React.ReactNode }) {
  const siteUrl = getCanonicalSiteUrl();
  const publishedPlans = await fetchPublishedPlansForSeo();
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Pricing", path: "/pricing" },
    ],
    siteUrl
  );
  const offers = buildPricingOffersSchema(siteUrl, publishedPlans);
  const schemas: Array<Record<string, unknown>> = offers ? [breadcrumb, offers] : [breadcrumb];

  return (
    <>
      <JsonLd data={schemas} />
      {children}
    </>
  );
}
