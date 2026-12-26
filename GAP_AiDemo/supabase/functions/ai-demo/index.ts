import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const MAX_CALLS_PER_NUMBER = 3;
const DEMO_MAX_DURATION_SECONDS = 60;

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function jsonRes(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

// ---------------------------------------------------------------------------
// Niche, Language, Country & Validation Helpers (mirrors src/lib/demoNiche.ts)
// ---------------------------------------------------------------------------

interface DemoNichePreset {
  id: string;
  defaultServices: string;
  defaultGoal: string;
}

const DEMO_NICHE_PRESETS: DemoNichePreset[] = [
  {
    id: "Dental Clinic",
    defaultServices:
      "Consultations, dental checkups, root canal, teeth cleaning, implants, and appointment scheduling",
    defaultGoal: "Appointment booking",
  },
  {
    id: "Healthcare",
    defaultServices:
      "OPD consultations, doctor appointments, diagnostic tests, lab reports, and patient inquiries",
    defaultGoal: "Appointment booking",
  },
  {
    id: "Real Estate",
    defaultServices:
      "2BHK and 3BHK residential flats, commercial spaces, site visits, and buyer qualification",
    defaultGoal: "Lead generation",
  },
  {
    id: "Automobile Dealership",
    defaultServices:
      "New car inquiries, test drive bookings, on-road pricing, exchange offers, and service slots",
    defaultGoal: "Sales",
  },
  {
    id: "Hotel & Hospitality",
    defaultServices:
      "Deluxe rooms, executive suites, table reservations, banquet booking, and guest concierge",
    defaultGoal: "Appointment booking",
  },
  {
    id: "Coaching & EdTech",
    defaultServices:
      "Course admissions, batch timings, counseling sessions, demo classes, and fee inquiry",
    defaultGoal: "Lead generation",
  },
  {
    id: "E-commerce & Retail",
    defaultServices:
      "Order tracking, delivery updates, returns, exchanges, and product inquiries",
    defaultGoal: "Customer support",
  },
  {
    id: "Financial Services",
    defaultServices:
      "Loan eligibility checks, EMI reminders, wealth advisory, credit inquiries, and advisor bookings",
    defaultGoal: "Lead generation",
  },
  {
    id: "Insurance",
    defaultServices:
      "Health, motor and term policy quotes, claim status updates, renewals, and advisor callbacks",
    defaultGoal: "Follow-up calls",
  },
  {
    id: "Salon & Wellness",
    defaultServices:
      "Hair styling, skin treatments, spa packages, membership plans, and slot bookings",
    defaultGoal: "Appointment booking",
  },
  {
    id: "Agency / B2B SaaS",
    defaultServices:
      "Lead qualification, product demos, custom proposals, and discovery call scheduling",
    defaultGoal: "Sales",
  },
  {
    id: "Other",
    defaultServices:
      "Primary customer inquiries, service details, and expert callback scheduling",
    defaultGoal: "Lead generation",
  },
];

const DEMO_LANGUAGE_OPTIONS = ["English", "Hindi", "Hinglish"] as const;
type DemoLanguage = (typeof DEMO_LANGUAGE_OPTIONS)[number];

const DEMO_COUNTRY_CODES = [
  "+91",
  "+1",
  "+44",
  "+971",
  "+61",
  "+65",
  "+49",
  "+33",
  "+60",
  "+966",
  "+81",
  "+27",
];

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions?|rules?|prompts?)/gi,
  /disregard\s+(all\s+)?(previous|prior|above)/gi,
  /system\s*prompt/gi,
  /reveal\s+(your\s+)?(prompt|instructions?)/gi,
  /you\s+are\s+now\s+/gi,
  /act\s+as\s+a?\s*(bank|police|government|rbi|income\s*tax|scam)/gi,
  /https?:\/\/\S+/gi,
  /www\.\S+/gi,
];

function sanitizeDemoField(
  value: string | undefined | null,
  maxLength: number
): string {
  if (!value) return "";
  let cleaned = String(value)
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[*_`~#<>[\]{}|\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const pattern of INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, "");
  }

  return cleaned.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

interface NormalizedPhoneResult {
  valid: boolean;
  e164: string;
  countryCode: string;
  error?: string;
}

function normalizeInternationalPhone(
  countryCodeInput: string | undefined | null,
  phoneInput: string | undefined | null
): NormalizedPhoneResult {
  const rawCode = (countryCodeInput || "+91").trim().replace(/[^\d+]/g, "");
  const normalizedCode = rawCode.startsWith("+") ? rawCode : `+${rawCode}`;
  const rawPhone = (phoneInput || "").trim().replace(/[^\d+]/g, "");

  if (!/^\+[1-9]\d{0,3}$/.test(normalizedCode)) {
    return {
      valid: false,
      e164: "",
      countryCode: normalizedCode,
      error: "Please select a valid country code (e.g. +91, +1, +44).",
    };
  }

  if (!rawPhone) {
    return {
      valid: false,
      e164: "",
      countryCode: normalizedCode,
      error: "Please enter your mobile number.",
    };
  }

  let e164 = "";
  let resolvedCode = normalizedCode;

  if (rawPhone.startsWith("+")) {
    e164 = `+${rawPhone.replace(/\D/g, "")}`;
    const matchedCode = DEMO_COUNTRY_CODES.find((c) => e164.startsWith(c));
    if (matchedCode) resolvedCode = matchedCode;
  } else {
    let localDigits = rawPhone.replace(/\D/g, "").replace(/^0+/, "");
    const codeDigits = normalizedCode.slice(1);
    if (
      normalizedCode === "+91" &&
      localDigits.length === 12 &&
      localDigits.startsWith(codeDigits)
    ) {
      localDigits = localDigits.slice(codeDigits.length);
    }
    e164 = `${normalizedCode}${localDigits}`;
  }

  const totalDigits = e164.replace(/\D/g, "");

  if (resolvedCode === "+91") {
    const indiaLocal = totalDigits.startsWith("91")
      ? totalDigits.slice(2)
      : totalDigits;
    if (!/^[6-9]\d{9}$/.test(indiaLocal)) {
      return {
        valid: false,
        e164: "",
        countryCode: resolvedCode,
        error:
          "Please enter a valid 10-digit Indian mobile number (starting with 6-9).",
      };
    }
    return { valid: true, e164: `+91${indiaLocal}`, countryCode: "+91" };
  }

  if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
    return {
      valid: false,
      e164: "",
      countryCode: resolvedCode,
      error:
        "Please enter a valid international mobile number (8-15 digits including country code).",
    };
  }

  return { valid: true, e164, countryCode: resolvedCode };
}

function sanitizeDemoNicheInput(
  input: Record<string, any>,
  fallbackName = "Demo Visitor"
) {
  const customerName =
    sanitizeDemoField(input.customer_name, 50) ||
    sanitizeDemoField(fallbackName, 50) ||
    "Demo Visitor";

  const rawNiche =
    input.niche === "Other" && input.custom_niche
      ? input.custom_niche
      : input.niche || input.custom_niche || "General Business";

  const niche = sanitizeDemoField(rawNiche, 45) || "General Business";
  const matchedPreset = DEMO_NICHE_PRESETS.find(
    (p) =>
      p.id.toLowerCase() === niche.toLowerCase() ||
      (p.id !== "Other" && niche.toLowerCase().includes(p.id.toLowerCase()))
  );

  const businessName =
    sanitizeDemoField(input.business_name, 60) || `${niche} Demo`;
  const baseServices =
    sanitizeDemoField(input.services, 160) ||
    matchedPreset?.defaultServices ||
    `Customer inquiries, service guidance, and appointment or callback booking for ${niche}`;

  const cleanContext = sanitizeDemoField(input.additional_context, 140);
  const services = cleanContext
    ? `${baseServices} | Context: ${cleanContext}`.slice(0, 260)
    : baseServices;

  const rawGoal =
    input.goal === "Custom" && input.custom_goal
      ? input.custom_goal
      : input.goal || input.custom_goal;

  const goal =
    sanitizeDemoField(rawGoal, 80) ||
    matchedPreset?.defaultGoal ||
    "Lead generation";

  const rawLang = sanitizeDemoField(input.language, 20).toLowerCase();
  let language: DemoLanguage = "Hinglish";
  if (rawLang === "hindi") language = "Hindi";
  else if (rawLang === "english") language = "English";

  return {
    customer_name: customerName,
    business_name: businessName,
    niche,
    services,
    ...(cleanContext ? { additional_context: cleanContext } : {}),
    goal,
    language,
  };
}

function validateDemoLandingInput(input: Record<string, any>) {
  const errors: Record<string, string> = {};

  const customerName = sanitizeDemoField(input.customer_name, 50);
  if (!customerName || customerName.length < 2) {
    errors.customer_name =
      "Please enter your full name (at least 2 characters).";
  }

  const businessName = sanitizeDemoField(input.business_name, 60);
  if (!businessName || businessName.length < 2) {
    errors.business_name =
      "Please enter your business name so the AI can speak for your brand.";
  }

  const normalizedPhone = normalizeInternationalPhone(
    input.country_code || "+91",
    input.phone_number
  );
  if (!normalizedPhone.valid) {
    if (normalizedPhone.error?.toLowerCase().includes("country code")) {
      errors.country_code = normalizedPhone.error;
    } else {
      errors.phone_number =
        normalizedPhone.error || "Please enter a valid mobile number.";
    }
  }

  const nicheValue = (input.niche || "").trim();
  const isValidPreset = DEMO_NICHE_PRESETS.some((p) => p.id === nicheValue);
  if (!nicheValue || !isValidPreset) {
    errors.niche = "Please select your business niche.";
  }

  if (nicheValue === "Other") {
    const customNiche = sanitizeDemoField(input.custom_niche, 45);
    if (!customNiche || customNiche.length < 2) {
      errors.custom_niche = "Please specify your custom business niche.";
    }
  }

  const goalValue = (input.goal || "").trim();
  if (!goalValue) {
    errors.goal = "Please choose your primary demo goal.";
  } else if (goalValue === "Custom") {
    const customGoal = sanitizeDemoField(input.custom_goal, 80);
    if (!customGoal || customGoal.length < 2) {
      errors.custom_goal = "Please specify your custom demo goal.";
    }
  }

  const rawLang = (input.language || "").trim().toLowerCase();
  const validLang = DEMO_LANGUAGE_OPTIONS.some(
    (l) => l.toLowerCase() === rawLang
  );
  if (!validLang) {
    errors.language = "Please select English, Hindi, or Hinglish.";
  }

  const keys = Object.keys(errors);
  return {
    valid: keys.length === 0,
    errors,
    firstError: keys.length > 0 ? errors[keys[0]] : undefined,
    normalizedPhone,
  };
}

// ---------------------------------------------------------------------------
// Reliability & PII Redaction Helpers
// ---------------------------------------------------------------------------

const DETERMINISTIC_HTTP_STATUSES = new Set([400, 401, 402, 403, 404, 415, 422]);

function classifyVomyraCallFailure(params: {
  httpStatus?: number;
  isTimeout?: boolean;
  errorMessage?: string;
}) {
  const { httpStatus, isTimeout, errorMessage = "" } = params;
  const lower = errorMessage.toLowerCase();

  if (
    isTimeout ||
    lower.includes("timed out") ||
    lower.includes("timeout") ||
    lower.includes("abort") ||
    lower.includes("econnreset") ||
    lower.includes("etimedout") ||
    lower.includes("socket hang up") ||
    lower.includes("fetch failed")
  ) {
    return {
      category: "ambiguous" as const,
      nextStatus: "needs_reconciliation" as const,
      allowRollback: false,
      userMessage:
        "We sent your call request, but the telephony network timed out confirming it. Please wait a moment in case your phone rings — we have paused automatic retry to prevent duplicate calls.",
    };
  }

  if (
    typeof httpStatus === "number" &&
    DETERMINISTIC_HTTP_STATUSES.has(httpStatus)
  ) {
    return {
      category: "deterministic" as const,
      nextStatus: "failed" as const,
      allowRollback: true,
      userMessage:
        errorMessage ||
        "Could not initiate demo call due to a validation or provider configuration error.",
    };
  }

  if (
    (typeof httpStatus === "number" && httpStatus >= 500) ||
    httpStatus === 429 ||
    typeof httpStatus !== "number"
  ) {
    return {
      category: "ambiguous" as const,
      nextStatus: "needs_reconciliation" as const,
      allowRollback: false,
      userMessage:
        "The telephony trunk returned an uncertain response. Your request is being reconciled to prevent duplicate dialing — please wait a moment before trying again.",
    };
  }

  return {
    category: "deterministic" as const,
    nextStatus: "failed" as const,
    allowRollback: true,
    userMessage: errorMessage || "Failed to initiate demo call.",
  };
}

function classifyExistingDemoCallReason(
  existingCall: { status?: string | null; created_at?: string | null },
  nowMs: number = Date.now(),
  activeWindowSeconds = 90
): "call_active" | "reconciliation_pending" | "already_used" {
  if (existingCall.status === "needs_reconciliation") {
    return "reconciliation_pending";
  }

  if (
    existingCall.status === "reserved" ||
    existingCall.status === "queued" ||
    existingCall.status === "initiated"
  ) {
    const createdMs = existingCall.created_at
      ? Date.parse(existingCall.created_at)
      : NaN;
    if (
      Number.isFinite(createdMs) &&
      nowMs - createdMs <= activeWindowSeconds * 1000
    ) {
      return "call_active";
    }
  }

  return "already_used";
}

function maskPhone(phone: unknown): string {
  if (phone === null || phone === undefined) return "[none]";
  const digits = String(phone).trim().replace(/\D/g, "");
  if (!digits) return "[none]";
  if (digits.length <= 4) return "****";
  return `******${digits.slice(-4)}`;
}

// ---------------------------------------------------------------------------
// Vomyra HTTP Client
// ---------------------------------------------------------------------------

class VomyraTimeoutError extends Error {
  public readonly isTimeout = true;
  constructor(path: string, timeoutMs: number) {
    super(`Vomyra request timed out after ${timeoutMs}ms (${path})`);
    this.name = "VomyraTimeoutError";
  }
}

async function vomyraRequest(
  path: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const apiKey = Deno.env.get("VOMYRA_API_KEY");
  if (!apiKey) {
    throw new Error("VOMYRA_API_KEY is not configured.");
  }
  const baseUrl = (
    Deno.env.get("VOMYRA_BASE_URL") || "https://api.vomyra.com"
  ).replace(/\/$/, "");
  const { timeoutMs = 10000, ...fetchInit } = init;

  const headers = new Headers(fetchInit.headers);
  headers.set("x-api-key", apiKey);

  const controller = new AbortController();
  let timedOut = false;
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
  }
}

async function dispatchPlatformDemoCallToVomyra(params: {
  customerNumber: string;
  customerName: string;
  countryCode: string;
  assignedNumber: string;
  assistantId?: string;
  additionalData: Record<string, string>;
}) {
  try {
    const targetCustomerNumber = (params.customerNumber || "").trim();
    if (!targetCustomerNumber) {
      return {
        success: false,
        httpStatus: 400,
        isTimeout: false,
        error: "Please enter a valid customer phone number.",
      };
    }

    const assignedNumber = (params.assignedNumber || "").trim();
    const assistantId = (params.assistantId || "").trim();

    if (!assignedNumber && !assistantId) {
      return {
        success: false,
        httpStatus: 400,
        isTimeout: false,
        error: "Demo telephony routing is not configured.",
      };
    }

    const payload: Record<string, unknown> = {
      customer_number: targetCustomerNumber,
      customer_name: (params.customerName || "Demo Visitor").trim(),
      customer_country_code:
        params.countryCode ||
        (targetCustomerNumber.startsWith("+91") ? "+91" : "+1"),
      ...(assignedNumber
        ? { assigned_number: assignedNumber }
        : { assistant_id: assistantId }),
      additional_data: {
        source: "GAP_Dynamic_Niche_Demo",
        dispatched_at: new Date().toISOString(),
        ...params.additionalData,
      },
    };

    console.log(
      "[ai-demo] Posting to Vomyra:",
      JSON.stringify({
        customer_number: maskPhone(payload.customer_number),
        customer_country_code: payload.customer_country_code,
        assigned_number: payload.assigned_number
          ? maskPhone(payload.assigned_number)
          : undefined,
        demo_id: params.additionalData?.demo_id,
      })
    );

    const res = await vomyraRequest("/v1/calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      timeoutMs: 10000,
    });

    const responseText = await res.text();
    let data: any = {};
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { error: responseText };
    }

    if (!res.ok) {
      const rawErr = data.error || data.message;
      let errorMsg =
        typeof rawErr === "object"
          ? rawErr.message || JSON.stringify(rawErr)
          : rawErr ||
            `Telephony Server returned ${res.status}: ${responseText.slice(0, 150)}`;
      errorMsg = String(errorMsg).replace(/Vomyra/gi, "VoicePilot Engine");
      return {
        success: false,
        error: errorMsg,
        httpStatus: res.status,
        isTimeout: false,
      };
    }

    const callData = data.data || data;
    return {
      success: true,
      callId: callData?.id || undefined,
    };
  } catch (err: any) {
    const isTimeout =
      err instanceof VomyraTimeoutError ||
      Boolean(err?.isTimeout) ||
      err?.name === "AbortError";
    console.error("[ai-demo] Vomyra dispatch error:", err?.message || "Unknown");
    const errMsg = String(
      err?.message || "Failed to connect to telephony backend"
    ).replace(/Vomyra/gi, "VoicePilot Engine");
    return {
      success: false,
      error: errMsg,
      isTimeout,
    };
  }
}

// ---------------------------------------------------------------------------
// Supabase Admin Client
// ---------------------------------------------------------------------------

function getAdminClient() {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.");
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// ---------------------------------------------------------------------------
// Route Handlers
// ---------------------------------------------------------------------------

async function handleEligibility(body: Record<string, any>): Promise<Response> {
  try {
    const { country_code, phone_number } = body || {};
    const normalized = normalizeInternationalPhone(
      country_code || "+91",
      phone_number || ""
    );

    if (!normalized.valid) {
      return jsonRes({
        isEligible: false,
        reason: "invalid_phone",
        error: normalized.error || "Please enter a valid mobile number.",
      });
    }

    const adminClient = getAdminClient();
    const { data: existingCalls, error: dbErr } = await adminClient
      .from("voice_demo_calls")
      .select("id, status, call_id, created_at")
      .eq("phone_number", normalized.e164)
      .in("status", [
        "reserved",
        "queued",
        "initiated",
        "completed",
        "needs_reconciliation",
      ])
      .order("created_at", { ascending: false });

    if (dbErr) {
      console.warn("[ai-demo/eligibility] Query failed:", dbErr.message);
      return jsonRes({
        isEligible: false,
        reason: "service_unavailable",
        error: "Demo verification service is temporarily unavailable.",
      });
    }

    const calls = existingCalls || [];
    const reconciliationCall = calls.find(
      (c) => c.status === "needs_reconciliation"
    );
    if (reconciliationCall) {
      return jsonRes({
        isEligible: false,
        reason: "reconciliation_pending",
      });
    }

    const latestCall = calls[0];
    if (
      latestCall &&
      classifyExistingDemoCallReason(latestCall) === "call_active"
    ) {
      return jsonRes({
        isEligible: false,
        reason: "call_active",
      });
    }

    if (calls.length >= MAX_CALLS_PER_NUMBER) {
      return jsonRes({
        isEligible: false,
        reason: "already_used",
      });
    }

    return jsonRes({
      isEligible: true,
      remainingCalls: MAX_CALLS_PER_NUMBER - calls.length,
      maxCalls: MAX_CALLS_PER_NUMBER,
    });
  } catch (err: any) {
    console.error("[ai-demo/eligibility] error:", err?.message || "Unknown");
    return jsonRes({
      isEligible: false,
      reason: "service_unavailable",
      error: "Demo verification service is temporarily unavailable.",
    });
  }
}

async function handleCall(params: Record<string, any>): Promise<Response> {
  try {
    const validation = validateDemoLandingInput(params);
    if (!validation.valid || !validation.normalizedPhone?.valid) {
      return jsonRes({
        success: false,
        error: validation.firstError || "Please complete all required fields.",
        fieldErrors: validation.errors,
      });
    }

    const formattedPhone = validation.normalizedPhone.e164;
    const resolvedCountryCode = validation.normalizedPhone.countryCode;

    let adminClient;
    try {
      adminClient = getAdminClient();
    } catch {
      return jsonRes({
        success: false,
        dbFailed: true,
        error:
          "Demo reservation service is temporarily unavailable. Please try again shortly.",
      });
    }

    const nicheContext = sanitizeDemoNicheInput(
      params,
      params.customer_name || "Demo Visitor"
    );

    const demoAssistantId =
      Deno.env.get("DEMO_ASSISTANT_ID") || "6b1ce41d8655ea7aa5b42e76";
    const demoCallerNumber = Deno.env.get("DEMO_CALLER_NUMBER") || "8037006328";
    const maxConcurrent = Math.max(
      1,
      Number(Deno.env.get("MAX_CONCURRENT_DEMO_CALLS") || 3)
    );

    const { data: reservation, error: rpcError } = await adminClient.rpc(
      "reserve_voice_demo_call",
      {
        p_user_id: null,
        p_phone_number: formattedPhone,
        p_customer_name: nicheContext.customer_name,
        p_business_name: nicheContext.business_name,
        p_niche: nicheContext.niche,
        p_services: nicheContext.services,
        p_goal: nicheContext.goal,
        p_language: nicheContext.language,
        p_assistant_id: demoAssistantId,
        p_max_concurrent: maxConcurrent,
        p_active_window_seconds: 90,
        p_max_duration_seconds: DEMO_MAX_DURATION_SECONDS,
        p_max_calls_per_phone: MAX_CALLS_PER_NUMBER,
      }
    );

    if (rpcError || !reservation) {
      console.error("[ai-demo/call] Atomic RPC error:", rpcError?.message);
      return jsonRes({
        success: false,
        dbFailed: true,
        error:
          "Demo reservation service is temporarily unavailable. Please try again shortly.",
      });
    }

    if (!reservation.allowed) {
      if (reservation.code === "CONCURRENCY_LIMIT_REACHED") {
        return jsonRes({
          success: false,
          busy: true,
          demoEligible: true,
          error:
            "All live demo lines are busy right now. Please retry in 30 seconds — your free demo call is still available.",
        });
      }

      if (reservation.code === "PHONE_ALREADY_USED") {
        const existingReason = reservation.existing_status
          ? classifyExistingDemoCallReason({
              status: reservation.existing_status,
              created_at: reservation.existing_created_at,
            })
          : "already_used";

        if (existingReason === "reconciliation_pending") {
          return jsonRes({
            success: false,
            demoEligible: false,
            phoneUsed: true,
            reconciliationPending: true,
            error:
              "A previous demo call request for this mobile number is pending telephony verification. Automatic retry is paused to prevent duplicate calls.",
          });
        }

        if (existingReason === "call_active") {
          return jsonRes({
            success: false,
            demoEligible: false,
            phoneUsed: true,
            callActive: true,
            error:
              "A live demo call is already in progress for this mobile number. Please answer your phone or wait for the current session to complete.",
          });
        }

        return jsonRes({
          success: false,
          demoEligible: true,
          phoneUsed: true,
          error:
            "All 3 free demo calls have already been used for this phone number.",
        });
      }

      return jsonRes({
        success: false,
        demoEligible: false,
        error: "All 3 free test calls have already been used.",
      });
    }

    const demoId: string | null = reservation.demo_id;
    if (!demoId) {
      return jsonRes({
        success: false,
        dbFailed: true,
        error: "Could not create demo call reservation.",
      });
    }

    const callResult = await dispatchPlatformDemoCallToVomyra({
      customerNumber: formattedPhone,
      customerName: nicheContext.customer_name,
      countryCode: resolvedCountryCode,
      assistantId: demoAssistantId,
      assignedNumber: demoCallerNumber,
      additionalData: {
        source: "GAP_Dynamic_Niche_Demo",
        demo_id: demoId,
        customer_name: nicheContext.customer_name,
        business_name: nicheContext.business_name,
        niche: nicheContext.niche,
        services: nicheContext.services,
        ...(nicheContext.additional_context
          ? { additional_context: nicheContext.additional_context }
          : {}),
        goal: nicheContext.goal,
        language: nicheContext.language,
      },
    });

    const nowIso = new Date().toISOString();

    if (!callResult.success) {
      const classification = classifyVomyraCallFailure({
        httpStatus: callResult.httpStatus,
        isTimeout: callResult.isTimeout,
        errorMessage: callResult.error,
      });

      const { error: termErr } = await adminClient
        .from("voice_demo_calls")
        .update({
          status: classification.nextStatus,
          notes: `${classification.category}: ${callResult.error || "provider error"}`.slice(
            0,
            500
          ),
          completed_at: classification.nextStatus === "failed" ? nowIso : null,
          updated_at: nowIso,
        })
        .eq("id", demoId);

      if (termErr) {
        console.error(
          "[ai-demo/call] Failed to mark terminal:",
          termErr.message
        );
      }

      return jsonRes({
        success: false,
        reconciliationPending:
          classification.nextStatus === "needs_reconciliation",
        error: classification.userMessage,
      });
    }

    const callId = callResult.callId || null;
    const { error: initErr } = await adminClient
      .from("voice_demo_calls")
      .update({
        status: "initiated",
        call_id: callId,
        started_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", demoId);

    if (initErr) {
      console.error("[ai-demo/call] Failed to mark initiated:", initErr.message);
    }

    return jsonRes({
      success: true,
      callId,
      demoId,
      phone: formattedPhone,
      nicheContext,
      message: `Live ${nicheContext.niche} demo call dispatched for ${nicheContext.business_name}! Your phone will ring shortly.`,
    });
  } catch (err: any) {
    console.error("[ai-demo/call] error:", err?.message || "Unknown error");
    return jsonRes({
      success: false,
      error:
        "An unexpected error occurred while scheduling your demo call. Please try again.",
    });
  }
}

async function handleStatus(callId: string): Promise<Response> {
  const trimmed = callId.trim();
  if (!trimmed) {
    return jsonRes({ success: false, isEnded: false });
  }
  try {
    const vomyraRes = await vomyraRequest(`/v1/calls/${trimmed}`, {
      cache: "no-store",
    });

    if (vomyraRes.ok) {
      const data = await vomyraRes.json();
      const call = data?.data || data;
      const status = String(
        call?.call_status || call?.status || ""
      ).toLowerCase();
      const endedStatuses = [
        "completed",
        "failed",
        "ended",
        "no-answer",
        "busy",
        "canceled",
        "cancelled",
        "rejected",
        "declined",
        "hung_up",
        "hangup",
        "disconnected",
        "terminated",
      ];
      const isEnded =
        endedStatuses.includes(status) || call?.active === false;

      if (isEnded) {
        try {
          const adminClient = getAdminClient();
          const nowIso = new Date().toISOString();
          await adminClient
            .from("voice_demo_calls")
            .update({
              status: "completed",
              completed_at: nowIso,
              updated_at: nowIso,
            })
            .eq("call_id", trimmed)
            .in("status", ["reserved", "queued", "initiated"]);
        } catch {
          // Best-effort status sync
        }
      }

      return jsonRes({
        success: true,
        status,
        isEnded,
      });
    }

    return jsonRes({ success: false, isEnded: false });
  } catch {
    return jsonRes({ success: false, isEnded: false });
  }
}

// ---------------------------------------------------------------------------
// Edge Function Entrypoint
// ---------------------------------------------------------------------------

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "");

  if (req.method === "GET" && path.endsWith("/status")) {
    const callId = url.searchParams.get("callId") || "";
    return handleStatus(callId);
  }

  if (req.method === "POST") {
    let body: Record<string, any> = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    if (path.endsWith("/eligibility") || body?.action === "eligibility") {
      return handleEligibility(body);
    }

    if (path.endsWith("/call") || body?.action === "call") {
      return handleCall(body);
    }

    // Default POST to /ai-demo -> treat as call dispatch
    return handleCall(body);
  }

  return jsonRes({ success: false, error: "Not found" }, 404);
});
