import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Book a Personalized AI Voice Agent Demo",
  description:
    "Schedule a personalized GAP VoicePilot demo or try a live AI phone call in Hindi, English, or Hinglish tailored to your sales, appointment booking, or customer support workflow.",
  alternates: {
    canonical: "/demo",
  },
  openGraph: {
    title: `Book a Personalized AI Voice Agent Demo | ${SITE_NAME}`,
    description:
      "See how GAP VoicePilot automates live sales calls, support follow-ups, and regional Hinglish phone workflows.",
    url: "/demo",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} Demo` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Book a Personalized AI Voice Agent Demo | ${SITE_NAME}`,
    description:
      "See how GAP VoicePilot automates live sales calls, support follow-ups, and regional Hinglish phone workflows.",
    images: ["/opengraph-image"],
  },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Demo", path: "/demo" },
  ]);

  return (
    <>
      <JsonLd data={breadcrumb} />
      {children}
    </>
  );
}
