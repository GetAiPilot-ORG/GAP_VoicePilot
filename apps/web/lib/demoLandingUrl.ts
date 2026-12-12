import {
  DEMO_LANGUAGE_OPTIONS,
  DEMO_NICHE_PRESETS,
  type DemoLanguage,
} from "./demoNiche";

export interface DemoLandingUrlOptions {
  niche?: string;
  language?: string;
  source?: string;
}

const DEFAULT_LOCAL_DEMO_PATH = "/ai-demo";

/**
 * Returns true if the incoming HTTP Host header targets the dedicated demo subdomain
 * (e.g., demo.getaipilot.online or demo.localhost:3002).
 */
export function isDemoSubdomainHost(host: string | null | undefined): boolean {
  if (!host) return false;
  const hostname = host.trim().toLowerCase().split(":")[0];
  return (
    hostname === "demo.getaipilot.online" ||
    hostname === "demo.localhost" ||
    hostname.startsWith("demo.")
  );
}

/**
 * Resolves the canonical URL for the Dedicated Dynamic Demo Landing Page.
 * Uses NEXT_PUBLIC_DEMO_LANDING_URL (e.g. https://demo.getaipilot.online) when configured,
 * and falls back cleanly to /live-demo in local development or single-host deployments.
 */
export function getDemoLandingUrl(
  options: DemoLandingUrlOptions = {},
  configuredBaseUrl: string | undefined = process.env.NEXT_PUBLIC_DEMO_LANDING_URL
): string {
  const rawBase = (configuredBaseUrl || "").trim().replace(/\/+$/, "");
  const isAbsolute = /^https?:\/\//i.test(rawBase);
  const basePath = rawBase || DEFAULT_LOCAL_DEMO_PATH;

  const params = new URLSearchParams();
  if (options.niche && options.niche.trim()) {
    params.set("niche", options.niche.trim());
  }
  if (options.language && options.language.trim()) {
    params.set("lang", options.language.trim());
  }
  if (options.source && options.source.trim()) {
    params.set("src", options.source.trim());
  }

  const query = params.toString();
  if (!query) return basePath;

  if (isAbsolute) {
    return `${basePath}/?${query}`;
  }
  return `${basePath}?${query}`;
}

/**
 * Resolves links back to the main GAP VoicePilot marketing site when running on demo.getaipilot.online.
 */
export function getMainSiteUrl(
  path = "/",
  configuredMainUrl: string | undefined = process.env.NEXT_PUBLIC_MAIN_SITE_URL
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const rawBase = (configuredMainUrl || "").trim().replace(/\/+$/, "");
  if (rawBase && /^https?:\/\//i.test(rawBase)) {
    return `${rawBase}${normalizedPath}`;
  }
  return normalizedPath;
}

/**
 * Matches a query parameter value to a valid DEMO_NICHE_PRESETS id, or returns the default preset.
 */
export function resolveDemoNichePresetFromQuery(
  rawNiche: string | null | undefined
): string {
  if (!rawNiche || !rawNiche.trim()) {
    return DEMO_NICHE_PRESETS[0].id;
  }
  const normalized = rawNiche.trim().toLowerCase();
  const exact = DEMO_NICHE_PRESETS.find(
    (p) =>
      p.id.toLowerCase() === normalized ||
      p.label.toLowerCase() === normalized
  );
  if (exact) return exact.id;

  const partial = DEMO_NICHE_PRESETS.find(
    (p) =>
      p.id !== "Other" &&
      (p.id.toLowerCase().includes(normalized) ||
        normalized.includes(p.id.toLowerCase()))
  );
  return partial ? partial.id : DEMO_NICHE_PRESETS[0].id;
}

/**
 * Matches a query parameter value to a supported DemoLanguage, defaulting to Hinglish.
 */
export function resolveDemoLanguageFromQuery(
  rawLang: string | null | undefined
): DemoLanguage {
  if (!rawLang || !rawLang.trim()) return "Hinglish";
  const normalized = rawLang.trim().toLowerCase();
  const match = DEMO_LANGUAGE_OPTIONS.find(
    (lang) => lang.toLowerCase() === normalized
  );
  return match || "Hinglish";
}
