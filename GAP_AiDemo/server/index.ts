import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getAdminClient } from "../src/lib/supabaseAdmin";
import {
  normalizeInternationalPhone,
  sanitizeDemoNicheInput,
  validateDemoLandingInput,
  type SanitizedDemoNicheContext,
} from "../src/lib/demoNiche";
import {
  classifyExistingDemoCallReason,
  orchestrateAtomicDemoCall,
  type AtomicReservationResult,
} from "../src/lib/demoCallReliability";
import { dispatchPlatformDemoCallToVomyra } from "../src/lib/vomyraDemoDispatch";
import { vomyraRequest } from "../src/lib/vomyra";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const MAX_CALLS_PER_NUMBER = 3;
const DEMO_MAX_DURATION_SECONDS = 60;

app.post("/api/demo/eligibility", async (req, res) => {
  try {
    const { country_code, phone_number } = req.body || {};
    const normalized = normalizeInternationalPhone(
      country_code || "+91",
      phone_number || ""
    );

    if (!normalized.valid) {
      return res.json({
        isEligible: false,
        reason: "invalid_phone",
        error: normalized.error || "Please enter a valid mobile number.",
      });
    }

    const adminClient = await getAdminClient();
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
      console.warn("[eligibility] Query failed:", dbErr.message);
      return res.json({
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
      return res.json({
        isEligible: false,
        reason: "reconciliation_pending",
      });
    }

    const latestCall = calls[0];
    if (
      latestCall &&
      classifyExistingDemoCallReason(latestCall) === "call_active"
    ) {
      return res.json({
        isEligible: false,
        reason: "call_active",
      });
    }

    if (calls.length >= MAX_CALLS_PER_NUMBER) {
      return res.json({
        isEligible: false,
        reason: "already_used",
      });
    }

    return res.json({
      isEligible: true,
      remainingCalls: MAX_CALLS_PER_NUMBER - calls.length,
      maxCalls: MAX_CALLS_PER_NUMBER,
    });
  } catch (err: any) {
    console.error("eligibility error:", err?.message || "Unknown error");
    return res.json({
      isEligible: false,
      reason: "service_unavailable",
      error: "Demo verification service is temporarily unavailable.",
    });
  }
});

app.post("/api/demo/call", async (req, res) => {
  try {
    const params = req.body || {};
    const validation = validateDemoLandingInput(params);
    if (!validation.valid || !validation.normalizedPhone?.valid) {
      return res.json({
        success: false,
        error: validation.firstError || "Please complete all required fields.",
        fieldErrors: validation.errors,
      });
    }

    const formattedPhone = validation.normalizedPhone.e164;
    const resolvedCountryCode = validation.normalizedPhone.countryCode;

    let adminClient;
    try {
      adminClient = await getAdminClient();
    } catch {
      return res.json({
        success: false,
        dbFailed: true,
        error:
          "Demo reservation service is temporarily unavailable. Please try again shortly.",
      });
    }

    const nicheContext: SanitizedDemoNicheContext = sanitizeDemoNicheInput(
      params,
      params.customer_name || "Demo Visitor"
    );

    const demoAssistantId =
      process.env.DEMO_ASSISTANT_ID ||
      process.env.NEXT_PUBLIC_DEMO_ASSISTANT_ID ||
      "6b1ce41d8655ea7aa5b42e76";

    const demoCallerNumber = process.env.DEMO_CALLER_NUMBER || "8037006328";
    const maxConcurrent = Math.max(
      1,
      Number(process.env.MAX_CONCURRENT_DEMO_CALLS || 3)
    );

    const result = await orchestrateAtomicDemoCall({
      reserveAtomic: async () => {
        const { data, error } = await adminClient.rpc(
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

        if (error) {
          console.error("[demo/call] Atomic RPC error:", error.message);
          return { data: null, error: { message: error.message } };
        }
        return { data: data as AtomicReservationResult, error: null };
      },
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
          console.error("[demo/call] Failed to mark initiated:", error.message);
        }
      },
      markTerminal: async (
        demoId: string,
        status: "failed" | "needs_reconciliation",
        notes: string
      ) => {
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
          console.error("[demo/call] Failed to mark terminal:", error.message);
        }
      },
    });

    if (!result.success) {
      return res.json(result);
    }

    return res.json({
      success: true,
      callId: result.callId,
      demoId: result.demoId,
      phone: formattedPhone,
      nicheContext,
      message: `Live ${nicheContext.niche} demo call dispatched for ${nicheContext.business_name}! Your phone will ring shortly.`,
    });
  } catch (err: any) {
    console.error("demo/call error:", err?.message || "Unknown error");
    return res.json({
      success: false,
      error:
        "An unexpected error occurred while scheduling your demo call. Please try again.",
    });
  }
});

app.get("/api/demo/status", async (req, res) => {
  const callId = String(req.query.callId || "").trim();
  if (!callId) {
    return res.json({ success: false, isEnded: false });
  }
  try {
    const vomyraRes = await vomyraRequest(`/v1/calls/${callId}`, {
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
          const adminClient = await getAdminClient();
          const nowIso = new Date().toISOString();
          await adminClient
            .from("voice_demo_calls")
            .update({
              status: "completed",
              completed_at: nowIso,
              updated_at: nowIso,
            })
            .eq("call_id", callId)
            .in("status", ["reserved", "queued", "initiated"]);
        } catch {
          // Best-effort status sync
        }
      }

      return res.json({
        success: true,
        status,
        isEnded,
      });
    }

    return res.json({ success: false, isEnded: false });
  } catch {
    return res.json({ success: false, isEnded: false });
  }
});

const distDir = path.resolve(__dirname, "../dist");
app.use(express.static(distDir));
app.get("*", (_req, res) => {
  res.sendFile(path.join(distDir, "index.html"));
});

const port = Number(process.env.PORT || (process.env.NODE_ENV === "production" ? 3003 : 3004));
app.listen(port, "0.0.0.0", () => {
  console.log(`GAP_AiDemo API server listening on http://localhost:${port}`);
});

