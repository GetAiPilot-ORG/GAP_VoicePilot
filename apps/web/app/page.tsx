import type { Metadata } from "next";
import HomePageClient from "@/components/HomePageClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildHomeFaqSchema } from "@/lib/seo";
import { fetchRawPublishedPlanRows } from "@/lib/seoPlans";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const initialDbPlans = await fetchRawPublishedPlanRows();

  return (
    <>
      <JsonLd data={buildHomeFaqSchema()} />
      <HomePageClient initialDbPlans={initialDbPlans} />
    </>
  );
}
