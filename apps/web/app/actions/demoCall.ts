"use server";

import { getCurrentWorkspace, getAdminClient } from "@/lib/workspace";
import {
  normalizeInternationalPhone,
  sanitizeDemoNicheInput,
  validateDemoLandingInput,
  type SanitizedDemoNicheContext,
} from "@/lib/demoNiche";
import {
  classifyExistingDemoCallReason,
  orchestrateAtomicDemoCall,
  type AtomicReservationResult,
} from "@/lib/demoCallReliability";
import { triggerTestCallAction } from "./calls";
import { dispatchPlatformDemoCallToVomyra } from "@/lib/vomyraDemoDispatch";

export interface DemoCallStatusResponse {
  isEligible: boolean;
  isAuthenticated: boolean;
  phone?: string;
  name?: string;
  demoCall?: {
    id?: string;
    phone_number?: string;
    business_name?: string;
    niche?: string;
    status?: string;
    call_id?: string;
    created_at?: string;
  } | null;
  reason?: string;
}

export interface TriggerOneTimeDemoCallParams {
  phone_number: string;
  country_code?: string;
  customer_name?: string;
  business_name?: string;
  niche?: string;
  custom_niche?: string;
  services?: string;
  additional_context?: string;
  goal?: string;
  custom_goal?: string;
  language?: string;
  strictValidation?: boolean;
}

/**
 * Check if current user is logged in and whether they have already used their 1 free test call.
 */
export async function checkDemoEligibilityAction(): Promise<DemoCallStatusResponse> {
  try {
    const workspace = await getCurrentWorkspace();
    if (!workspace?.userId) {
      return {
        isAuthenticated: false,
        isEligible: false,
        reason: "unauthenticated",
      };
    }

    const userId = workspace.userId;
    const adminClient = await getAdminClient();

    if (!adminClient) {
      return {
        isAuthenticated: true,
        isEligible: false,
        reason: "service_unavailable",
      };
    }

    // 1. Check database table voice_demo_calls (ignore failed deterministic attempts so users can retry)
    const { data: existingCall, error: dbErr } = await adminClient
      .from("voice_demo_calls")
      .select("id, phone_number, business_name, niche, status, call_id, created_at")
      .eq("user_id", userId)
      .in("status", ["reserved", "queued", "initiated", "completed", "needs_reconciliation"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (dbErr) {
      console.warn("[checkDemoEligibility] Table query failed:", dbErr.message);
      return {
        isAuthenticated: true,
        isEligible: false,
        reason: "service_unavailable",
      };
    }

    if (existingCall) {
      return {
        isAuthenticated: true,
        isEligible: false,
        demoCall: existingCall,
        phone: existingCall.phone_number,
        reason: classifyExistingDemoCallReason(existingCall),
      };
    }

    // 2. Check user metadata lock as secondary guard
    const userRes = await adminClient.auth.admin.getUserById(userId);
    const user = userRes?.data?.user;
    if (user?.user_metadata?.voice_demo_call_used) {
      return {
        isAuthenticated: true,
        isEligible: false,
        reason: "already_used",
      };
    }

    const prefillPhone = user?.phone || user?.user_metadata?.phone || "";
    const prefillName =
      user?.user_metadata?.full_name ||
      user?.user_metadata?.name ||
      user?.email?.split("@")[0] ||
      "";

    return {
      isAuthenticated: true,
      isEligible: true,
      phone: prefillPhone,
      name: prefillName,
    };
  } catch (err: any) {
    console.error("checkDemoEligibilityAction error:", err?.message || "Unknown error");
    return {
      isAuthenticated: false,
      isEligible: false,
      reason: "eligibility_error",
    };
  }
}

/**
 * Trigger a one-time free dynamic-niche demo call for an authenticated user.
 * Enforces multi-instance concurrency atomically in PostgreSQL (fail-closed),
 * isolates context per unique demo_id / Vomyra call_id, and never mutates system_prompt.
 */
export interface TriggerOneTimeDemoCallResponse {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  needAuth?: boolean;
  busy?: boolean;
  dbFailed?: boolean;
  demoEligible?: boolean;
  phoneUsed?: boolean;
  callActive?: boolean;
  reconciliationPending?: boolean;
  callId?: string | null;
  demoId?: string | null;
  phone?: string;
  nicheContext?: SanitizedDemoNicheContext;
  message?: string;
}

export async function triggerOneTimeDemoCallAction(
  params: TriggerOneTimeDemoCallParams
): Promise<TriggerOneTimeDemoCallResponse> {
  try {
    // 1. Verify Authentication
    const workspace = await getCurrentWorkspace();
    if (!workspace?.userId) {
      return {
        success: false,
        error: "Authentication required. Please sign in to request a live demo call.",
        needAuth: true,
      };
    }

    const userId = workspace.userId;

    // 2. Server-side validation of landing form fields (strict mode) & International E.164 Phone Normalization
    let formattedPhone = "";
    let resolvedCountryCode = params.country_code || "+91";

    if (params.strictValidation) {
      const validation = validateDemoLandingInput(params);
      if (!validation.valid || !validation.normalizedPhone?.valid) {
        return {
          success: false,
          error: validation.firstError || "Please complete all required fields.",
          fieldErrors: validation.errors,
        };
      }
      formattedPhone = validation.normalizedPhone.e164;
      resolvedCountryCode = validation.normalizedPhone.countryCode;
    } else if (params.country_code) {
      const normalized = normalizeInternationalPhone(params.country_code, params.phone_number);
      if (!normalized.valid) {
        return {
          success: false,
          error: normalized.error || "Please enter a valid mobile number.",
        };
      }
      formattedPhone = normalized.e164;
      resolvedCountryCode = normalized.countryCode;
    } else {
      const rawPhone = (params.phone_number || "").trim().replace(/[^\d+]/g, "");
      if (!rawPhone || rawPhone.replace(/\D/g, "").length < 10) {
        return {
          success: false,
          error: "Please enter a valid 10-digit phone number.",
        };
      }

      formattedPhone = rawPhone;
      if (!formattedPhone.startsWith("+")) {
        const digitsOnly = formattedPhone.replace(/\D/g, "");
        if (digitsOnly.length === 10) {
          formattedPhone = `+91${digitsOnly}`;
        } else {
          formattedPhone = `+${digitsOnly}`;
        }
      }
      resolvedCountryCode = formattedPhone.startsWith("+91") ? "+91" : undefined as any;
    }

    const adminClient = await getAdminClient();
    if (!adminClient) {
      return {
        success: false,
        dbFailed: true,
        error: "Database service unavailable. Please try again later.",
      };
    }

    // 3. Pre-check user metadata lock & resolve user profile
    const userRes = await adminClient.auth.admin.getUserById(userId);
    const user = userRes?.data?.user;
    if (user?.user_metadata?.voice_demo_call_used) {
      return {
        success: false,
        demoEligible: false,
        error: "Your 1 free test call has already been used.",
      };
    }

    const fallbackName =
      user?.user_metadata?.full_name ||
      user?.user_metadata?.name ||
      user?.email?.split("@")[0] ||
      "Demo Visitor";

    // 4. Sanitize & enrich dynamic niche context (strict prompt-injection guardrails)
    const nicheContext: SanitizedDemoNicheContext = sanitizeDemoNicheInput(params, fallbackName);

    // 5. Resolve Master Dynamic Demo Assistant & Dedicated Demo Caller Number
    const demoAssistantId =
      process.env.DEMO_ASSISTANT_ID ||
      process.env.NEXT_PUBLIC_DEMO_ASSISTANT_ID ||
      "6b1ce41d8655ea7aa5b42e76";

    const demoCallerNumber =
      process.env.DEMO_CALLER_NUMBER ||
      "8037006328";

    const maxConcurrent = Math.max(1, Number(process.env.MAX_CONCURRENT_DEMO_CALLS || 3));

    // 6. Atomic Postgres RPC reservation + fail-closed dispatch + reconciliation handling
    const result = await orchestrateAtomicDemoCall({
      reserveAtomic: async () => {
        const { data, error } = await adminClient.rpc("reserve_voice_demo_call", {
          p_user_id: userId,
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
          p_max_duration_seconds: 60,
        });

        if (error) {
          console.error("[triggerOneTimeDemoCall] Atomic RPC error:", error.message);
          return { data: null, error: { message: error.message } };
        }
        return { data: data as AtomicReservationResult, error: null };
      },

      lockUserMetadata: async () => {
        await adminClient.auth.admin.updateUserById(userId, {
          user_metadata: {
            ...user?.user_metadata,
            voice_demo_call_used: true,
            voice_demo_call_reserved_at: new Date().toISOString(),
          },
        });
      },

      unlockUserMetadata: async () => {
        try {
          await adminClient.auth.admin.updateUserById(userId, {
            user_metadata: {
              ...user?.user_metadata,
              voice_demo_call_used: false,
            },
          });
        } catch (err: any) {
          console.error("[triggerOneTimeDemoCall] Metadata unlock error:", err?.message || "Unknown");
        }
      },

      dispatchCall: async (demoId: string) => {
        const callRes = await triggerTestCallAction({
          customerNumber: formattedPhone,
          customerName: nicheContext.customer_name,
          countryCode: resolvedCountryCode || (formattedPhone.startsWith("+91") ? "+91" : undefined),
          assistantId: demoAssistantId,
          assignedNumber: demoCallerNumber,
          isPlatformDemo: true,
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

        return {
          success: Boolean(callRes.success),
          callId: callRes.callId || callRes.call?.id,
          error: callRes.error,
          httpStatus: (callRes as any).httpStatus,
          isTimeout: Boolean((callRes as any).isTimeout),
        };
      },

      markInitiated: async (demoId: string, callId: string | null) => {
        const nowIso = new Date().toISOString();
        const { error } = await adminClient
          .from("voice_demo_calls")
          .update({
            status: "initiated",
            call_id: callId,
            started_at: nowIso,
            updated_at: nowIso,
          })
          .eq("id", demoId);
        if (error) {
          console.error("[triggerOneTimeDemoCall] Failed to mark initiated:", error.message);
        }
      },

      markTerminal: async (demoId: string, status: "failed" | "needs_reconciliation", notes: string) => {
        const nowIso = new Date().toISOString();
        const { error } = await adminClient
          .from("voice_demo_calls")
          .update({
            status,
            notes,
            completed_at: status === "failed" ? nowIso : null,
            updated_at: nowIso,
          })
          .eq("id", demoId);
        if (error) {
          console.error("[triggerOneTimeDemoCall] Failed to update terminal state:", error.message);
        }
      },
    });

    if (!result.success) {
      return result;
    }

    return {
      success: true,
      callId: result.callId,
      demoId: result.demoId,
      phone: formattedPhone,
      nicheContext,
      message: `Live ${nicheContext.niche} demo call dispatched for ${nicheContext.business_name}! Your phone will ring shortly.`,
    };
  } catch (err: any) {
    console.error("triggerOneTimeDemoCallAction error:", err?.message || "Unknown error");
    return {
      success: false,
      error: "An unexpected error occurred while scheduling your demo call. Please try again.",
    };
  }
}

export interface AnonymousPhoneEligibilityResponse {
  isEligible: boolean;
  reason?: "already_used" | "call_active" | "reconciliation_pending" | "service_unavailable" | "invalid_phone";
  error?: string;
}

/**
 * Checks one-free-demo eligibility for an anonymous /ai-demo visitor strictly by
 * normalized E.164 mobile number against public.voice_demo_calls (fail-closed).
 * Returns only status flags (never exposes other customers' PII).
 */
export async function checkAnonymousPhoneDemoEligibilityAction(params: {
  country_code?: string;
  phone_number: string;
}): Promise<AnonymousPhoneEligibilityResponse> {
  try {
    const normalized = normalizeInternationalPhone(params.country_code || "+91", params.phone_number);
    if (!normalized.valid) {
      return {
        isEligible: false,
        reason: "invalid_phone",
        error: normalized.error || "Please enter a valid mobile number.",
      };
    }

    const adminClient = await getAdminClient();
    if (!adminClient) {
      return {
        isEligible: false,
        reason: "service_unavailable",
        error: "Demo verification service is temporarily unavailable.",
      };
    }

    const { data: existingCall, error: dbErr } = await adminClient
      .from("voice_demo_calls")
      .select("id, status, created_at")
      .eq("phone_number", normalized.e164)
      .in("status", ["reserved", "queued", "initiated", "completed", "needs_reconciliation"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (dbErr) {
      console.warn("[checkAnonymousPhoneDemoEligibility] Query failed:", dbErr.message);
      return {
        isEligible: false,
        reason: "service_unavailable",
        error: "Demo verification service is temporarily unavailable.",
      };
    }

    if (existingCall) {
      return {
        isEligible: false,
        reason: classifyExistingDemoCallReason(existingCall),
      };
    }

    return { isEligible: true };
  } catch (err: any) {
    console.error("checkAnonymousPhoneDemoEligibilityAction error:", err?.message || "Unknown error");
    return {
      isEligible: false,
      reason: "service_unavailable",
      error: "Demo verification service is temporarily unavailable.",
    };
  }
}

export interface TriggerAnonymousAiDemoCallParams {
  customer_name: string;
  business_name: string;
  country_code: string;
  phone_number: string;
  niche: string;
  custom_niche?: string;
  services?: string;
  additional_context?: string;
  goal: string;
  custom_goal?: string;
  language: string;
}

/**
 * Triggers a one-time free personalized demo call from the standalone /ai-demo page
 * without requiring login or account creation.
 *
 * Eligibility identity is STRICTLY the normalized E.164 mobile number enforced atomically
 * in PostgreSQL (reserve_voice_demo_call RPC + partial unique index on phone_number),
 * sharing the global MAX_CONCURRENT_DEMO_CALLS = 3 cap, fail-closed DB behavior,
 * Vomyra timeout/reconciliation handling, and PII redaction.
 */
export async function triggerAnonymousAiDemoCallAction(
  params: TriggerAnonymousAiDemoCallParams
): Promise<TriggerOneTimeDemoCallResponse> {
  try {
    // 1. Strict server-side field + international E.164 phone validation
    const validation = validateDemoLandingInput(params);
    if (!validation.valid || !validation.normalizedPhone?.valid) {
      return {
        success: false,
        error: validation.firstError || "Please complete all required fields.",
        fieldErrors: validation.errors,
      };
    }

    const formattedPhone = validation.normalizedPhone.e164;
    const resolvedCountryCode = validation.normalizedPhone.countryCode;

    // 2. Fail-closed database client check
    const adminClient = await getAdminClient();
    if (!adminClient) {
      return {
        success: false,
        dbFailed: true,
        error: "Demo reservation service is temporarily unavailable. Please try again shortly.",
      };
    }

    // 3. Sanitize dynamic niche context (strict prompt-injection guardrails)
    const nicheContext: SanitizedDemoNicheContext = sanitizeDemoNicheInput(
      params,
      params.customer_name || "Demo Visitor"
    );

    // 4. Resolve shared Dynamic Niche Demo Assistant & dedicated demo caller number
    const demoAssistantId =
      process.env.DEMO_ASSISTANT_ID ||
      process.env.NEXT_PUBLIC_DEMO_ASSISTANT_ID ||
      "6b1ce41d8655ea7aa5b42e76";

    const demoCallerNumber =
      process.env.DEMO_CALLER_NUMBER ||
      "8037006328";

    const maxConcurrent = Math.max(1, Number(process.env.MAX_CONCURRENT_DEMO_CALLS || 3));

    // 5. Atomic Postgres RPC reservation (p_user_id = null -> phone-number-only permanent identity)
    const result = await orchestrateAtomicDemoCall({
      reserveAtomic: async () => {
        const { data, error } = await adminClient.rpc("reserve_voice_demo_call", {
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
          p_max_duration_seconds: 60,
        });

        if (error) {
          console.error("[triggerAnonymousAiDemoCall] Atomic RPC error:", error.message);
          return { data: null, error: { message: error.message } };
        }
        return { data: data as AtomicReservationResult, error: null };
      },

      // No user account exists for anonymous /ai-demo visitors
      lockUserMetadata: async () => {},
      unlockUserMetadata: async () => {},

      dispatchCall: async (demoId: string) => {
        const callRes = await dispatchPlatformDemoCallToVomyra({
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

        return {
          success: Boolean(callRes.success),
          callId: callRes.callId,
          error: callRes.error,
          httpStatus: callRes.httpStatus,
          isTimeout: Boolean(callRes.isTimeout),
        };
      },

      markInitiated: async (demoId: string, callId: string | null) => {
        const nowIso = new Date().toISOString();
        const { error } = await adminClient
          .from("voice_demo_calls")
          .update({
            status: "initiated",
            call_id: callId,
            started_at: nowIso,
            updated_at: nowIso,
          })
          .eq("id", demoId);
        if (error) {
          console.error("[triggerAnonymousAiDemoCall] Failed to mark initiated:", error.message);
        }
      },

      markTerminal: async (demoId: string, status: "failed" | "needs_reconciliation", notes: string) => {
        const nowIso = new Date().toISOString();
        const { error } = await adminClient
          .from("voice_demo_calls")
          .update({
            status,
            notes,
            completed_at: status === "failed" ? nowIso : null,
            updated_at: nowIso,
          })
          .eq("id", demoId);
        if (error) {
          console.error("[triggerAnonymousAiDemoCall] Failed to update terminal state:", error.message);
        }
      },
    });

    if (!result.success) {
      return result;
    }

    return {
      success: true,
      callId: result.callId,
      demoId: result.demoId,
      phone: formattedPhone,
      nicheContext,
      message: `Live ${nicheContext.niche} demo call dispatched for ${nicheContext.business_name}! Your phone will ring shortly.`,
    };
  } catch (err: any) {
    console.error("triggerAnonymousAiDemoCallAction error:", err?.message || "Unknown error");
    return {
      success: false,
      error: "An unexpected error occurred while scheduling your demo call. Please try again.",
    };
  }
}
