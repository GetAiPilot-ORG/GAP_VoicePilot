export type DemoCallFailureCategory = "deterministic" | "ambiguous";

export interface DemoCallFailureClassification {
  category: DemoCallFailureCategory;
  nextStatus: "failed" | "needs_reconciliation";
  allowRollback: boolean;
  userMessage: string;
}

const DETERMINISTIC_HTTP_STATUSES = new Set([400, 401, 402, 403, 404, 415, 422]);

/**
 * Classifies Vomyra dial errors into deterministic (safe to mark failed & allow retry)
 * vs. ambiguous (timeout / 5xx / network drop where a call may already have been dialed,
 * requiring reconciliation instead of blind redial).
 */
export function classifyVomyraCallFailure(params: {
  httpStatus?: number;
  isTimeout?: boolean;
  errorMessage?: string;
}): DemoCallFailureClassification {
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
      category: "ambiguous",
      nextStatus: "needs_reconciliation",
      allowRollback: false,
      userMessage:
        "We sent your call request, but the telephony network timed out confirming it. Please wait a moment in case your phone rings — we have paused automatic retry to prevent duplicate calls.",
    };
  }

  if (typeof httpStatus === "number" && DETERMINISTIC_HTTP_STATUSES.has(httpStatus)) {
    return {
      category: "deterministic",
      nextStatus: "failed",
      allowRollback: true,
      userMessage: errorMessage || "Could not initiate demo call due to a validation or provider configuration error.",
    };
  }

  // 5xx, 429, or unknown transport errors are treated as ambiguous to prevent duplicate dials
  if ((typeof httpStatus === "number" && httpStatus >= 500) || httpStatus === 429 || typeof httpStatus !== "number") {
    return {
      category: "ambiguous",
      nextStatus: "needs_reconciliation",
      allowRollback: false,
      userMessage:
        "The telephony trunk returned an uncertain response. Your request is being reconciled to prevent duplicate dialing — please wait a moment before trying again.",
    };
  }

  return {
    category: "deterministic",
    nextStatus: "failed",
    allowRollback: true,
    userMessage: errorMessage || "Failed to initiate demo call.",
  };
}

export type DemoEligibilityReason =
  | "unauthenticated"
  | "service_unavailable"
  | "already_used"
  | "call_active"
  | "reconciliation_pending"
  | "eligibility_error";

/**
 * Classifies an existing voice_demo_calls row into the exact UI eligibility reason
 * without weakening the global one-time demo restriction (always ineligible).
 */
export function classifyExistingDemoCallReason(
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
    const createdMs = existingCall.created_at ? Date.parse(existingCall.created_at) : NaN;
    if (Number.isFinite(createdMs) && nowMs - createdMs <= activeWindowSeconds * 1000) {
      return "call_active";
    }
  }

  return "already_used";
}

export interface AtomicReservationResult {
  allowed: boolean;
  code: "RESERVED" | "CONCURRENCY_LIMIT_REACHED" | "USER_ALREADY_USED" | "PHONE_ALREADY_USED";
  demo_id: string | null;
  active_count: number;
  existing_status?: string | null;
  existing_created_at?: string | null;
}

export interface DemoDispatchResult {
  success: boolean;
  callId?: string;
  error?: string;
  httpStatus?: number;
  isTimeout?: boolean;
}

export interface OrchestrateDemoCallDeps {
  reserveAtomic: () => Promise<{ data: AtomicReservationResult | null; error: { message: string } | null }>;
  lockUserMetadata: () => Promise<void>;
  unlockUserMetadata: () => Promise<void>;
  dispatchCall: (demoId: string) => Promise<DemoDispatchResult>;
  markInitiated: (demoId: string, callId: string | null) => Promise<void>;
  markTerminal: (demoId: string, status: "failed" | "needs_reconciliation", notes: string) => Promise<void>;
}

/**
 * Pure, testable fail-closed demo call orchestration:
 * 1. Atomically reserve slot via Postgres RPC (fail-closed on any DB error)
 * 2. Dispatch Vomyra call with isolated demo_id
 * 3. On success -> mark initiated with unique Vomyra call_id
 * 4. On deterministic 4xx -> mark failed & unlock user for retry
 * 5. On ambiguous timeout/5xx -> mark needs_reconciliation & keep lock (no duplicate dial)
 */
export async function orchestrateAtomicDemoCall(deps: OrchestrateDemoCallDeps) {
  const { data: reservation, error: rpcError } = await deps.reserveAtomic();

  // Fail-closed: NEVER dial Vomyra when the database reservation check fails
  if (rpcError || !reservation) {
    return {
      success: false as const,
      dbFailed: true as const,
      error: "Demo reservation service is temporarily unavailable. Please try again shortly.",
    };
  }

  if (!reservation.allowed) {
    if (reservation.code === "CONCURRENCY_LIMIT_REACHED") {
      return {
        success: false as const,
        busy: true as const,
        demoEligible: true as const,
        error: "All live demo lines are busy right now. Please retry in 30 seconds — your free demo call is still available.",
      };
    }

    if (reservation.code === "PHONE_ALREADY_USED") {
      const existingReason = reservation.existing_status
        ? classifyExistingDemoCallReason({
            status: reservation.existing_status,
            created_at: reservation.existing_created_at,
          })
        : "already_used";

      if (existingReason === "reconciliation_pending") {
        return {
          success: false as const,
          demoEligible: false as const,
          phoneUsed: true as const,
          reconciliationPending: true as const,
          error:
            "A previous demo call request for this mobile number is pending telephony verification. Automatic retry is paused to prevent duplicate calls.",
        };
      }

      if (existingReason === "call_active") {
        return {
          success: false as const,
          demoEligible: false as const,
          phoneUsed: true as const,
          callActive: true as const,
          error:
            "A live demo call is already in progress for this mobile number. Please answer your phone or wait for the current session to complete.",
        };
      }

      return {
        success: false as const,
        demoEligible: true as const,
        phoneUsed: true as const,
        error: "All 3 free demo calls have already been used for this phone number.",
      };
    }

    return {
      success: false as const,
      demoEligible: false as const,
      error: "All 3 free test calls have already been used.",
    };
  }

  const demoId = reservation.demo_id;
  if (!demoId) {
    return {
      success: false as const,
      dbFailed: true as const,
      error: "Could not create demo call reservation.",
    };
  }

  await deps.lockUserMetadata();

  const callResult = await deps.dispatchCall(demoId);

  if (!callResult.success) {
    const classification = classifyVomyraCallFailure({
      httpStatus: callResult.httpStatus,
      isTimeout: callResult.isTimeout,
      errorMessage: callResult.error,
    });

    await deps.markTerminal(
      demoId,
      classification.nextStatus,
      `${classification.category}: ${callResult.error || "provider error"}`.slice(0, 500)
    );

    if (classification.allowRollback) {
      await deps.unlockUserMetadata();
    }

    return {
      success: false as const,
      reconciliationPending: classification.nextStatus === "needs_reconciliation",
      error: classification.userMessage,
    };
  }

  const callId = callResult.callId || null;
  await deps.markInitiated(demoId, callId);

  return {
    success: true as const,
    demoId,
    callId,
  };
}
