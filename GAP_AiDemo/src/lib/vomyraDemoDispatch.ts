import { vomyraRequest, VomyraTimeoutError } from "./vomyra";
import { sanitizeCallLogSummary } from "./redact";

export interface DispatchPlatformDemoCallParams {
  customerNumber: string;
  customerName: string;
  countryCode: string;
  assignedNumber: string;
  assistantId?: string;
  additionalData: Record<string, string>;
}

export interface DispatchPlatformDemoCallResult {
  success: boolean;
  callId?: string;
  error?: string;
  httpStatus?: number;
  isTimeout?: boolean;
}

/**
 * Internal server-only Vomyra dispatcher for platform dynamic-niche demo calls.
 *
 * Security note: This module is intentionally NOT a "use server" action so browsers
 * cannot invoke it directly. It must ONLY be called from inside orchestrateAtomicDemoCall()
 * after the atomic PostgreSQL reserve_voice_demo_call RPC succeeds.
 */
export async function dispatchPlatformDemoCallToVomyra(
  params: DispatchPlatformDemoCallParams
): Promise<DispatchPlatformDemoCallResult> {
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

    // Vomyra accepts exactly ONE of assigned_number or assistant_id.
    // Using assigned_number preserves the dedicated outbound caller ID (8037006328)
    // and routes to its bound shared Dynamic Niche Demo Agent (6b1ce41d8655ea7aa5b42e76).
    const payload: Record<string, unknown> = {
      customer_number: targetCustomerNumber,
      customer_name: (params.customerName || "Demo Visitor").trim(),
      customer_country_code:
        params.countryCode || (targetCustomerNumber.startsWith("+91") ? "+91" : "+1"),
      ...(assignedNumber ? { assigned_number: assignedNumber } : { assistant_id: assistantId }),
      additional_data: {
        source: "GAP_Dynamic_Niche_Demo",
        dispatched_at: new Date().toISOString(),
        ...params.additionalData,
      },
    };

    console.log(
      "[dispatchPlatformDemoCallToVomyra] Posting to Vomyra:",
      JSON.stringify(sanitizeCallLogSummary(payload))
    );

    const res = await vomyraRequest("/v1/calls", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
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
          : rawErr || `Telephony Server returned ${res.status}: ${responseText.slice(0, 150)}`;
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
    console.error("[dispatchPlatformDemoCallToVomyra] Error:", err?.message || "Unknown error");
    const errMsg = String(err?.message || "Failed to connect to telephony backend").replace(
      /Vomyra/gi,
      "VoicePilot Engine"
    );
    return {
      success: false,
      error: errMsg,
      isTimeout,
    };
  }
}
