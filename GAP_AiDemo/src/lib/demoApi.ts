/**
 * Resolves the base URL and headers for the AI Demo API.
 * Prefers the Supabase Edge Function (`ai-demo`) when configured,
 * falling back to the local `/api/demo` Express proxy in development.
 */

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

function resolveDemoApiBase(): string {
  const explicit = (env.VITE_DEMO_EDGE_FUNCTION_URL || "").trim().replace(/\/+$/, "");
  if (explicit) return explicit;

  const supabaseUrl = (env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (supabaseUrl) {
    return `${supabaseUrl}/functions/v1/ai-demo`;
  }

  return "/api/demo";
}

export function getDemoApiUrl(path: string): string {
  const base = resolveDemoApiBase();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function getDemoApiHeaders(includeJsonContentType = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers["Content-Type"] = "application/json";
  }

  const anonKey = (
    env.VITE_SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  if (anonKey) {
    headers.apikey = anonKey;
    headers.Authorization = `Bearer ${anonKey}`;
  }

  return headers;
}
