import type { PublishedPlanForSeo } from "./seo";

export interface RawPublishedPlanRow {
  id: string;
  name?: string | null;
  price_monthly: number;
  included_credits?: number | null;
  features?: {
    audience?: string;
    description?: string;
    feeNote?: string;
    feature_list?: string[];
    is_popular?: boolean;
    is_enterprise?: boolean;
  } | null;
}

/**
 * Fetches active published plan rows from Supabase (server-side, read-only)
 * using the exact query & ordering used by the homepage and /pricing page.
 */
export async function fetchRawPublishedPlanRows(): Promise<RawPublishedPlanRow[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!supabaseUrl || !anonKey) {
    return [];
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    const url = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/plans?is_active=eq.true&id=neq.sidebar_permissions&select=id,name,price_monthly,included_credits,features&order=price_monthly.asc`;
    const res = await fetch(url, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      signal: controller.signal,
      next: { revalidate: 300 },
    });

    if (!res.ok) return [];
    const rows = (await res.json()) as RawPublishedPlanRow[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Deduplicates and normalizes raw Supabase plan rows into verified SEO Offer entries.
 */
export function mapRowsToPublishedPlansForSeo(
  rows: RawPublishedPlanRow[]
): PublishedPlanForSeo[] {
  const uniqueMap = new Map<string, PublishedPlanForSeo>();

  for (const row of rows) {
    const name = String(row.name || row.id || "").trim();
    const priceMonthly = Number(row.price_monthly || 0);
    if (!name || !Number.isFinite(priceMonthly) || priceMonthly <= 0) continue;

    const dedupeKey = name.toLowerCase();
    if (uniqueMap.has(dedupeKey)) continue;

    const credits = Number(row.included_credits || 0);
    const description =
      row.features?.description ||
      row.features?.feeNote ||
      (credits > 0
        ? `${credits} AI calling minutes included.`
        : "AI voice calling plan.");

    uniqueMap.set(dedupeKey, {
      id: String(row.id || dedupeKey),
      name,
      priceMonthly,
      includedCredits: credits,
      description,
    });
  }

  return Array.from(uniqueMap.values());
}

/**
 * Convenience wrapper for layouts that only need verified SEO Offer structures.
 */
export async function fetchPublishedPlansForSeo(): Promise<PublishedPlanForSeo[]> {
  const rows = await fetchRawPublishedPlanRows();
  return mapRowsToPublishedPlansForSeo(rows);
}
