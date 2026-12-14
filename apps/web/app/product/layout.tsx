import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Product & Realtime Voice Architecture",
  description:
    "Explore GAP VoicePilot's realtime AI calling engine: streaming speech-to-reasoning-to-speech, Hindi/English/Hinglish mastery, live call handoffs, SIP routing, and campaign automation.",
  alternates: {
    canonical: "/product",
  },
  openGraph: {
    title: `Product & Realtime Voice Architecture | ${SITE_NAME}`,
    description:
      "Realtime AI voice engine built for live Indian business calls across Hindi, English, and Hinglish.",
    url: "/product",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} Product` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Product & Realtime Voice Architecture | ${SITE_NAME}`,
    description:
      "Realtime AI voice engine built for live Indian business calls across Hindi, English, and Hinglish.",
    images: ["/opengraph-image"],
  },
};

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Product", path: "/product" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumb} />
      {children}
    </>
  );
}
