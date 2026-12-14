import PricingPageClient from "@/components/PricingPageClient";
import { fetchRawPublishedPlanRows } from "@/lib/seoPlans";

export default async function PricingPage() {
  const initialDbPlans = await fetchRawPublishedPlanRows();

  return <PricingPageClient initialDbPlans={initialDbPlans} />;
}
