const DEFAULT_VOMYRA_BASE_URL = "https://api.vomyra.com";
const DEFAULT_VOMYRA_TIMEOUT_MS = 10000;

export class VomyraTimeoutError extends Error {
  public readonly isTimeout = true;
  public readonly timeoutMs: number;

  constructor(path: string, timeoutMs: number) {
    super(`Vomyra request timed out after ${timeoutMs}ms (${path})`);
    this.name = "VomyraTimeoutError";
    this.timeoutMs = timeoutMs;
  }
}

function getVomyraConfig() {
  const apiKey = process.env.VOMYRA_API_KEY;
  if (!apiKey) {
    throw new Error("VOMYRA_API_KEY is not configured.");
  }

  return {
    apiKey,
    baseUrl: (process.env.VOMYRA_BASE_URL || DEFAULT_VOMYRA_BASE_URL).replace(/\/$/, ""),
  };
}

export interface VomyraRequestInit extends RequestInit {
  timeoutMs?: number;
}

export async function vomyraRequest(path: string, init: VomyraRequestInit = {}): Promise<Response> {
  const { apiKey, baseUrl } = getVomyraConfig();
  const { timeoutMs = DEFAULT_VOMYRA_TIMEOUT_MS, signal: externalSignal, ...fetchInit } = init;

  const headers = new Headers(fetchInit.headers);
  headers.set("x-api-key", apiKey);

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`, {
      ...fetchInit,
      headers,
      signal: controller.signal,
    });
  } catch (err: any) {
    if (timedOut || err?.name === "AbortError") {
      throw new VomyraTimeoutError(path, timeoutMs);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function fetchVomyraCalls(limit: number) {
  const response = await vomyraRequest(`/v1/calls?limit=${limit}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Vomyra calls request failed (${response.status}).`);
  }

  return response.json();
}

export async function fetchVomyraNumbers() {
  const response = await vomyraRequest("/v1/numbers", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Vomyra numbers request failed (${response.status}).`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : (data.phone_numbers || data.data || []);
}
