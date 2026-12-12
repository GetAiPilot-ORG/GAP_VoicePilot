"use server";

import { revalidatePath } from "next/cache";
import { getAdminClient, requireCurrentWorkspace } from "@/lib/workspace";
import { createClient as createServerSupabaseClient } from "@/utils/supabase/server";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getRazorpayKeyId(): string {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
}

// Get the user's session token to pass to the Express backend
async function getAuthToken(): Promise<string> {
  const cookieStore = await cookies();
  const supabase = await createServerSupabaseClient(cookieStore);
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error("Unauthorized");
  }
  return session.access_token;
}

function getPaymentsApiUrl() {
  const apiUrl = (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000"
  ).replace(/\/$/, "");
  return apiUrl.endsWith("/api/v1")
    ? `${apiUrl}/payments`
    : `${apiUrl}/api/v1/payments`;
}

export async function getBillingDataAction() {
  const adminClient = await getAdminClient();
  const { workspaceId } = await requireCurrentWorkspace();

  // 1. Get Balance
  const { data: balanceData } = await adminClient.rpc(
    "get_workspace_credit_balance",
    {
      p_workspace_id: workspaceId,
    },
  );

  let balance = Number(balanceData || 0);

  const { data: wsData } = await adminClient
    .from("workspaces")
    .select("dedicated_number_entitlements")
    .eq("id", workspaceId)
    .single();

  const dedicatedNumberEntitlements = wsData?.dedicated_number_entitlements || 0;

  // 2. Get Subscription & Plan (including expired for renewal detection)
  let { data: sub } = await adminClient
    .from("workspace_subscriptions")
    .select("*, plans(*)")
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  // 2.1 Always reconcile with Hub Database (app_user_subscriptions) so upgrades,
  // downgrades, expirations, and platform-specific plans stay in sync.
  try {
    const cookieStore = await cookies();
    const supabase = await createServerSupabaseClient(cookieStore);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.email) {
      const hubUrl =
        process.env.HUB_SUPABASE_URL ||
        "https://uklxlappjcuvdqjvecfh.supabase.co";
      const hubKey =
        process.env.HUB_SUPABASE_SERVICE_ROLE_KEY ||
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVrbHhsYXBwamN1dmRxanZlY2ZoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODE0NzA4MywiZXhwIjoyMDgzNzIzMDgzfQ.8raDYx4BqeVELD691E720qBORhWEI4L68c_ED2JIt5w";
      const hubClient = createClient(hubUrl, hubKey);

      const { data: hubProfile } = await hubClient
        .from("profiles")
        .select("id, is_admin, role, subscription")
        .ilike("email", user.email)
        .maybeSingle();

      if (hubProfile) {
        const [{ data: hubSub }] = await Promise.all([
          hubClient
            .from("app_user_subscriptions")
            .select("*")
            .eq("user_id", hubProfile.id)
            .maybeSingle(),
        ]);

        const nowMs = Date.now();
        const hubRole = String(hubProfile.role || "").toLowerCase();
        const isHubAdmin = Boolean(hubProfile.is_admin) || hubRole === "admin";
        const isHubTester = !isHubAdmin && hubRole === "tester";

        const parsePlanTokens = (rawVal: unknown): string[] => {
          if (!rawVal) return [];
          const s = String(rawVal).trim();
          if (!s) return [];
          if (s.startsWith("[") && s.endsWith("]")) {
            try {
              const parsed = JSON.parse(s);
              if (Array.isArray(parsed)) return parsed.map((v) => String(v || "").trim()).filter(Boolean);
            } catch {
              // fall through
            }
          }
          return [s];
        };

        const resolveVoicePlanFromHub = (planIdRaw: unknown, planLabelRaw: unknown) => {
          const ids = parsePlanTokens(planIdRaw);
          const labels = parsePlanTokens(planLabelRaw);
          const candidates = ids.length ? ids.map((id, i) => `${id} ${labels[i] || ""}`.toLowerCase()) : [labels.join(" ").toLowerCase()];

          const specs = [
            {
              rank: 60,
              match: (c: string) =>
                c.includes("enterprise") || c.includes("enterprice") || c.includes("gap_scale") || c.includes("ultimate"),
              targetPlanId: "gap_enterprise",
              planLabel: "GAP Enterprise",
              targetMins: 250,
              priceMonthly: 8999,
              maxAssistants: 20,
              maxConcurrentCalls: 5,
              extraMinRate: 4,
              isBundle: true,
            },
            {
              rank: 50,
              match: (c: string) =>
                c.includes("gap_core") ||
                c.includes("gap core") ||
                c.includes("all_in_one") ||
                c.includes("bundle") ||
                c.includes("gap_max"),
              targetPlanId: "gap_core",
              planLabel: "GAP Core",
              targetMins: 300,
              priceMonthly: 4999,
              maxAssistants: 5,
              maxConcurrentCalls: 2,
              extraMinRate: 4,
              isBundle: true,
            },
            {
              rank: 30,
              match: (c: string) =>
                c.includes("calling_elite") || c.includes("call_elite") || c.includes("call elite") || c.includes("voice_elite"),
              targetPlanId: "call_elite",
              planLabel: "call elite",
              targetMins: 2000,
              priceMonthly: 7999,
              maxAssistants: 20,
              maxConcurrentCalls: 4,
              extraMinRate: 4,
              isBundle: false,
            },
            {
              rank: 20,
              match: (c: string) =>
                c.includes("calling_pro") || c.includes("call_pro") || c.includes("call pro") || c.includes("voice_pro"),
              targetPlanId: "call_pro",
              planLabel: "call pro",
              targetMins: 1000,
              priceMonthly: 4999,
              maxAssistants: 5,
              maxConcurrentCalls: 2,
              extraMinRate: 5,
              isBundle: false,
            },
            {
              rank: 10,
              match: (c: string) =>
                c.includes("calling_lite") ||
                c.includes("call_lite") ||
                c.includes("call basic") ||
                c.includes("voice_lite") ||
                c.includes("telecalling_agent_basic"),
              targetPlanId: "call_lite",
              planLabel: "call basic",
              targetMins: 250,
              priceMonthly: 1499,
              maxAssistants: 1,
              maxConcurrentCalls: 1,
              extraMinRate: 6,
              isBundle: false,
            },
          ];

          let best: (typeof specs)[number] | null = null;
          for (const candidate of candidates) {
            if (!candidate || candidate === "free" || candidate === "free_trial") continue;
            // Explicitly ignore other platform-specific plans (WhatsApp, Telegram, Social, CRM)
            const isOtherPlatformOnly =
              (candidate.includes("whatsapp") ||
                candidate.includes("wa_") ||
                candidate.includes("wp_") ||
                candidate.includes("telegram") ||
                candidate.includes("tg_") ||
                candidate.includes("social") ||
                candidate.includes("crm_")) &&
              !candidate.includes("gap_") &&
              !candidate.includes("all_in_one") &&
              !candidate.includes("bundle") &&
              !candidate.includes("enterprise") &&
              !candidate.includes("enterprice");
            if (isOtherPlatformOnly) continue;

            for (const spec of specs) {
              if (spec.match(candidate)) {
                if (!best || spec.rank > best.rank) best = spec;
                break;
              }
            }
          }
          return best;
        };

        const hubSubStatus = String(hubSub?.status || hubSub?.subscription_status || "").toLowerCase();
        const hasHubSubRow = Boolean(hubSub && (hubSub.plan_id || hubSub.plan_label));
        const isHubSubActive = Boolean(
          hubSub?.plan_id &&
            hubSub.plan_id !== "free" &&
            hubSub.plan_id !== "free_trial" &&
            (hubSubStatus === "" ||
              ["active", "prepaid", "captured", "trialing", "authenticated"].includes(hubSubStatus)) &&
            (!hubSub.expires_at || new Date(hubSub.expires_at).getTime() > nowMs),
        );

        const resolvedPlanIdStr = isHubAdmin
          ? "gap_enterprice"
          : isHubTester
            ? "gap_core"
            : isHubSubActive
              ? String(hubSub.plan_id || "")
              : "";

        const resolvedPlanLabelStr = isHubAdmin
          ? "GAP Enterprise"
          : isHubTester
            ? "GAP Core"
            : isHubSubActive
              ? String(hubSub.plan_label || "")
              : "";

        const matchedVoicePlan = resolvedPlanIdStr
          ? resolveVoicePlanFromHub(resolvedPlanIdStr, resolvedPlanLabelStr)
          : null;

        if (matchedVoicePlan) {
          // Sync dynamic label & limits from Hub pricing_plans table
          const { data: hubPricingRows } = await hubClient
            .from("pricing_plans")
            .select("plan_name, plan_label, amount, included_call_minutes, extra_call_rate_paise")
            .eq("is_active", true);

          const parsedHubIds = parsePlanTokens(resolvedPlanIdStr).map((t) => t.toLowerCase());
          const matchedPricingRow = (hubPricingRows || []).find((row: any) =>
            parsedHubIds.includes(String(row.plan_name || "").toLowerCase()),
          );

          const { targetPlanId } = matchedVoicePlan;
          const planLabel =
            matchedPricingRow?.plan_label ||
            (resolvedPlanLabelStr && !resolvedPlanLabelStr.startsWith("[") ? resolvedPlanLabelStr : "") ||
            matchedVoicePlan.planLabel;
          const targetMins = Number(matchedPricingRow?.included_call_minutes) || matchedVoicePlan.targetMins;
          const priceMonthly = matchedPricingRow?.amount ? Math.round(Number(matchedPricingRow.amount) / 100) : matchedVoicePlan.priceMonthly;
          const extraMinRate = matchedPricingRow?.extra_call_rate_paise ? Math.round(Number(matchedPricingRow.extra_call_rate_paise) / 100) : matchedVoicePlan.extraMinRate;
          const { maxAssistants, maxConcurrentCalls, isBundle } = matchedVoicePlan;

          // Ensure plan exists in Voice Pilot DB and keep its name synced with pricing_plans.plan_label
          const { data: planExists } = await adminClient
            .from("plans")
            .select("id, name")
            .eq("id", targetPlanId)
            .maybeSingle();

          if (!planExists) {
            await adminClient.from("plans").insert({
              id: targetPlanId,
              name: planLabel,
              price_monthly: priceMonthly,
              included_credits: targetMins,
              max_assistants: maxAssistants,
              max_concurrent_calls: maxConcurrentCalls,
              features: {
                badge: planLabel,
                description: `${targetMins} AI calling minutes included in ${planLabel}`,
                extra_min_rate: extraMinRate,
                campaigns: true,
                ecosystem: isBundle,
              },
              is_active: true,
            });
          } else if (planExists.name !== planLabel) {
            await adminClient
              .from("plans")
              .update({ name: planLabel })
              .eq("id", targetPlanId);
          }

          // Update/insert workspace subscription
          if (!sub || sub.status !== "active" || sub.plan_id !== targetPlanId) {
            await adminClient.from("workspace_subscriptions").upsert(
              {
                workspace_id: workspaceId,
                plan_id: targetPlanId,
                status: "active",
                current_period_start:
                  (isHubSubActive ? hubSub.started_at : undefined) ||
                  new Date().toISOString(),
                current_period_end:
                  (isHubSubActive ? hubSub.expires_at : undefined) ||
                  new Date(Date.now() + 30 * 86400000).toISOString(),
                ...(isHubSubActive && hubSub.last_payment_id
                  ? { razorpay_payment_id: hubSub.last_payment_id }
                  : {}),
                updated_at: new Date().toISOString(),
              },
              { onConflict: "workspace_id" },
            );

            await adminClient
              .from("profiles")
              .update({
                current_plan: targetPlanId,
              })
              .eq("id", user.id);
          }

          // Ensure credits are granted
          if (balance === 0) {
            const { data: existingLedger } = await adminClient
              .from("credit_ledger")
              .select("id")
              .eq("workspace_id", workspaceId)
              .limit(1);

            if (!existingLedger || existingLedger.length === 0) {
              await adminClient.from("credit_ledger").insert({
                workspace_id: workspaceId,
                type: "grant",
                amount: targetMins,
                description: `${planLabel} Included Monthly Credits (${targetMins} AI Mins)`,
                reference_id:
                  (isHubSubActive ? hubSub.last_payment_id : undefined) ||
                  `hub_sync_${Date.now()}`,
                created_at: new Date().toISOString(),
              });
            }
          }

          // Re-fetch sub and balance
          const [reSub, reBal] = await Promise.all([
            adminClient
              .from("workspace_subscriptions")
              .select("*, plans(*)")
              .eq("workspace_id", workspaceId)
              .eq("status", "active")
              .maybeSingle(),
            adminClient.rpc("get_workspace_credit_balance", {
              p_workspace_id: workspaceId,
            }),
          ]);
          if (reSub.data) sub = reSub.data;
          balance = Number(reBal.data || targetMins);
        } else if (sub && sub.status === "active") {
          // Check if the current active sub was synced from Hub (not a direct local VoicePilot payment)
          const isGapBundleSub =
            sub.plan_id === "gap_pro" ||
            sub.plan_id === "gap_core" ||
            sub.plan_id === "gap_enterprise" ||
            String(sub.plan_id || "").startsWith("gap_");

          let hasLocalPayment = false;
          if (!isGapBundleSub && sub.razorpay_payment_id) {
            const { data: localIntent } = await adminClient
              .from("payment_intents")
              .select("id")
              .eq("workspace_id", workspaceId)
              .eq("razorpay_payment_id", sub.razorpay_payment_id)
              .limit(1)
              .maybeSingle();
            hasLocalPayment = Boolean(localIntent);
          }

          if (isGapBundleSub || !hasLocalPayment) {
            // Hub has no active Voice-eligible plan (e.g. free, expired, or WhatsApp/Telegram/CRM-only plan)
            await adminClient
              .from("workspace_subscriptions")
              .update({
                status: "canceled",
                updated_at: new Date().toISOString(),
              })
              .eq("workspace_id", workspaceId);

            await adminClient
              .from("profiles")
              .update({ current_plan: null })
              .eq("id", user.id);

            await adminClient
              .from("credit_ledger")
              .delete()
              .eq("workspace_id", workspaceId)
              .ilike("description", "%Included Monthly Credits%");

            const reBal = await adminClient.rpc("get_workspace_credit_balance", {
              p_workspace_id: workspaceId,
            });
            sub = null;
            balance = Math.max(0, Number(reBal.data || 0));
          }
        }
      }
    }
  } catch (e) {
    console.warn("Auto-reconcile check notice:", e);
  }

  // 3. Get All Plans (active and unique)
  const { data: allPlans } = await adminClient
    .from("plans")
    .select("*")
    .neq("id", "sidebar_permissions")
    .eq("is_active", true)
    .order("price_monthly", { ascending: true });

  const uniquePlansMap = new Map();
  (allPlans || []).forEach((p: any) => {
    const key = (p.name || p.id).trim().toLowerCase();
    if (!uniquePlansMap.has(key)) {
      uniquePlansMap.set(key, p);
    }
  });
  const sanitizedPlans = Array.from(uniquePlansMap.values());

  // 4. Get Ledger History
  const { data: ledger } = await adminClient
    .from("credit_ledger")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(20);

  // 5. Get Active Phone Numbers
  const { data: phoneNumbers } = await adminClient
    .from("phone_numbers")
    .select("id, phone_number, current_period_end, assigned_assistant_id")
    .eq("workspace_id", workspaceId)
    .is("deleted_at", null);

  const activePhoneNumbers = (phoneNumbers || []).filter(
    (n: any) =>
      !n.current_period_end ||
      new Date(n.current_period_end).getTime() > Date.now(),
  );

  // 6. Get Payment Invoices & Orders History
  const { data: payments } = await adminClient
    .from("payment_intents")
    .select("*, plans(name)")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(30);

  return {
    workspaceId,
    balance,
    dedicatedNumberEntitlements,
    activePhoneNumbersCount: activePhoneNumbers.length,
    phoneNumbers: phoneNumbers || [],
    subscription: sub || null,
    plans: sanitizedPlans,
    ledger: ledger || [],
    payments: payments || [],
    razorpayKeyId: getRazorpayKeyId(),
  };
}

/**
 * Create a Razorpay Order - Proxies to Express API
 */
export async function createRazorpayOrderAction(params: {
  amount?: number;
  planId?: string;
  type: "top_up" | "plan_purchase" | "number_purchase";
}) {
  try {
    const token = await getAuthToken();

    const response = await fetch(`${getPaymentsApiUrl()}/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const err = await response.json();
      return {
        success: false,
        error: err.error || "Failed to create Razorpay Order",
      };
    }

    const data = await response.json();
    return {
      success: true,
      orderId: data.data.orderId,
      amount: data.data.amount,
      currency: data.data.currency,
      keyId: data.data.keyId || getRazorpayKeyId(),
    };
  } catch (err: any) {
    console.error("Proxy create-order error:", err);
    return { success: false, error: err.message || "Internal error" };
  }
}

/**
 * Verify Razorpay Payment - Proxies to Express API
 */
export async function verifyRazorpayPaymentAction(params: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) {
  try {
    const token = await getAuthToken();

    const response = await fetch(`${getPaymentsApiUrl()}/verify-payment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const err = await response.json();
      return {
        success: false,
        error: err.error || "Payment verification failed",
      };
    }

    const data = await response.json();

    // Revalidate the billing page to reflect new credits and plan status
    revalidatePath("/dashboard/billing");

    return {
      success: true,
      message: data.message,
      minutesGranted: data.creditsGranted,
    };
  } catch (err: any) {
    console.error("Proxy verify-payment error:", err);
    return { success: false, error: err.message || "Internal error" };
  }
}

export async function getCurrentPlanNameAction(): Promise<string> {
  try {
    const adminClient = await getAdminClient();
    const { workspaceId } = await requireCurrentWorkspace();
    const { data: sub } = await adminClient
      .from("workspace_subscriptions")
      .select("*, plans(name)")
      .eq("workspace_id", workspaceId)
      .maybeSingle();

    if (sub?.plans?.name) {
      return sub.plans.name;
    }
    if (sub?.plan_id) {
      return sub.plan_id.charAt(0).toUpperCase() + sub.plan_id.slice(1) + " Plan";
    }
    return "Free Plan";
  } catch (e) {
    return "Free Plan";
  }
}
