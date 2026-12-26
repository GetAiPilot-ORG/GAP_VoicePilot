"use client";

import { useState, useEffect, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { 
  createRazorpayOrderAction, 
  verifyRazorpayPaymentAction 
} from "@/app/actions/billing";
import { 
  CheckCircle2, 
  Zap, 
  Plus, 
  History, 
  ArrowUpRight, 
  ArrowDownLeft, 
  AlertCircle,
  PhoneCall,
  CreditCard,
  Check,
  ShieldAlert,
  Loader2,
  Sparkles
} from "@/components/ui/icons";

interface BillingClientProps {
  initialData: {
    workspaceId: string;
    balance: number;
    subscription: any;
    plans: any[];
    ledger: any[];
    payments?: any[];
    razorpayKeyId: string;
    dedicatedNumberEntitlements?: number;
    activePhoneNumbersCount?: number;
    phoneNumbers?: any[];
  };
}

export default function BillingClient({ initialData }: BillingClientProps) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [historyTab, setHistoryTab] = useState<"payments" | "ledger">("payments");
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState(1000);
  const [isPending, startTransition] = useTransition();
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [planCategory, setPlanCategory] = useState<'all' | 'call' | 'gap'>('all');

  const [userProfile, setUserProfile] = useState<{ email: string; name: string }>({
    email: "",
    name: "Customer"
  });

  // Sync state whenever server revalidates initialData
  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // Load Razorpay Script & Auth User dynamically on mount
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    const fetchUser = async () => {
      try {
        const { createClient } = await import("@/utils/supabase/client");
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const email = user.email || "";
          const name = user.user_metadata?.full_name || user.user_metadata?.name || email.split("@")[0] || "Customer";
          setUserProfile({ email, name });
        }
      } catch (e) {}
    };
    fetchUser();
  }, []);

  const hasActiveSub = Boolean(
    data.subscription &&
    data.subscription.status === 'active' &&
    (!data.subscription.current_period_end || new Date(data.subscription.current_period_end).getTime() > Date.now())
  );
  const isExpiredSub = Boolean(
    data.subscription &&
    data.subscription.current_period_end &&
    new Date(data.subscription.current_period_end).getTime() <= Date.now()
  );
  const activePlanId = hasActiveSub ? (data.subscription?.plans?.id || data.subscription?.plan_id) : null;
  const expiredPlanId = isExpiredSub ? (data.subscription?.plans?.id || data.subscription?.plan_id) : null;

  const expiredPhoneNumbers = (data.phoneNumbers || []).filter(
    (n: any) => n.current_period_end && new Date(n.current_period_end).getTime() <= Date.now()
  );
  const expiredPhoneNumbersCount = expiredPhoneNumbers.length;

  // Deduplicate plans to prevent showing multiple cards for same plan
  const uniquePlansMap = new Map();
  (data.plans || []).forEach((dbPlan: any) => {
    const key = (dbPlan.name || dbPlan.id).trim().toLowerCase();
    if (!uniquePlansMap.has(key)) {
      uniquePlansMap.set(key, dbPlan);
    }
  });
  const uniquePlans = Array.from(uniquePlansMap.values());

  const pricingTiers = (uniquePlans && uniquePlans.length > 0)
    ? uniquePlans.map((dbPlan: any) => {
        const feats = dbPlan.features || {};
        const isEnterprise = dbPlan.id === "enterprise" || feats.is_enterprise;
        return {
          id: dbPlan.id,
          audience: feats.audience || (isEnterprise ? "FOR ORGANIZATIONS" : "FOR STARTERS"),
          name: dbPlan.name || (isEnterprise ? "Enterprise" : "Plan"),
          description: feats.description || `${dbPlan.included_credits} AI calling minutes included.`,
          priceNum: dbPlan.price_monthly,
          price: dbPlan.price_monthly > 0 ? `₹${dbPlan.price_monthly.toLocaleString()}` : "Custom",
          period: dbPlan.price_monthly > 0 ? "/mo" : "",
          extraRate: feats.extra_min_rate ? `₹${feats.extra_min_rate}.00 / min` : "Custom",
          feeNote: feats.feeNote || (dbPlan.price_monthly > 0 ? `Includes ${dbPlan.included_credits} mins.` : "Contracted to your volume."),
          features: feats.feature_list || [
            `${dbPlan.included_credits} AI Calling Minutes`,
            `Hindi & English Support`,
            `Dedicated Business Number`
          ],
          isPopular: feats.is_popular || false,
          isEnterprise,
          btnText: isEnterprise ? "Talk to our team" : "Get Started"
        };
      })
    : [];
  const isGapPlan = (plan: any) => {
    const id = String(plan.id || "").toLowerCase();
    const name = String(plan.name || "").toLowerCase();
    return id.startsWith("gap_") || name.startsWith("gap") || id.includes("bundle");
  };

  const callPlans = pricingTiers.filter(p => !isGapPlan(p));
  const gapPlans = pricingTiers.filter(p => isGapPlan(p));

  const renderPlanCard = (plan: any, idx: number, list: any[]) => {
    const isCurrent = activePlanId !== null && plan.id === activePlanId;
    const isDark = plan.isPopular;
    const isLoading = loadingPlanId === plan.id;
    const currentPlanIndex = list.findIndex(p => p.id === activePlanId);
    const isDowngrade = currentPlanIndex !== -1 && idx < currentPlanIndex;

    return (
      <div 
        key={plan.id}
        className={`rounded-2xl p-6 flex flex-col justify-between transition-all ${
          isDark 
            ? "bg-black text-white shadow-2xl ring-2 ring-black" 
            : "bg-white text-black shadow-sm"
        }`}
      >
        <div>
          {/* Audience & Name */}
          <div className="mb-4 text-left">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className={`text-[10px] font-mono tracking-widest uppercase font-bold ${isDark ? "text-amber-400" : "text-black/50"}`}>
                {plan.audience}
              </p>
              {isGapPlan(plan) && (
                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                  Ecosystem
                </span>
              )}
            </div>
            <h3 className="text-xl font-extrabold tracking-tight">
              {plan.name}
            </h3>
            {plan.description && (
              <p className={`text-[11px] mt-1 font-normal ${isDark ? "text-neutral-300" : "text-black/60"}`}>
                {plan.description}
              </p>
            )}
          </div>

          {/* Price */}
          <div className="mb-3 text-left">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold tracking-tight">
                {plan.price}
              </span>
              {plan.period && (
                <span className={`text-xs font-semibold ${isDark ? "text-neutral-400" : "text-black/60"}`}>
                  {plan.period}
                </span>
              )}
            </div>
            {plan.feeNote && (
              <p className={`text-[10px] font-medium mt-1 ${isDark ? "text-neutral-400" : "text-black/50"}`}>
                {plan.feeNote}
              </p>
            )}
          </div>

          <hr className={`my-4 ${isDark ? "border-neutral-800" : "border-hairline"}`} />

          {/* Feature Checklist */}
          <div className="space-y-2.5 mb-6 text-left">
            {plan.features.map((feat: string, fidx: number) => (
              <div key={fidx} className="flex items-start gap-2 text-[11px] font-medium">
                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                  isDark ? "border-white/40 text-white" : "border-black/30 text-black"
                }`}>
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
                <span className={isDark ? "text-neutral-200" : "text-neutral-800"}>
                  {feat}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Button with Razorpay Integration */}
        <button
          disabled={!plan.isEnterprise && (isCurrent || isDowngrade || (isPending && isLoading))}
          onClick={() => {
            if (plan.isEnterprise) {
              window.location.href = "/demo";
              return;
            }
            handleRazorpaySubscribe(plan.id, plan.priceNum, plan.name);
          }}
          className={`w-full py-2.5 px-4 rounded-full font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 ${
            isCurrent
              ? "bg-emerald-600 text-white cursor-default"
              : isDowngrade
              ? "bg-neutral-200 text-neutral-500 cursor-not-allowed shadow-none border border-neutral-300"
              : isDark
              ? "bg-white text-black hover:bg-neutral-100"
              : "bg-[#1e1e2d] text-white hover:bg-black"
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Opening Razorpay...
            </>
          ) : isCurrent ? (
            "Active Plan"
          ) : isDowngrade ? (
            "Included in Plan"
          ) : isExpiredSub && plan.id === expiredPlanId ? (
            `Renew ${plan.name}`
          ) : (
            plan.btnText
          )}
        </button>
      </div>
    );
  };

  // Open Razorpay Modal for Wallet Recharge
  const handleRazorpayTopUp = () => {
    setMessage(null);
    startTransition(async () => {
      const orderRes = await createRazorpayOrderAction({
        amount: topUpAmount,
        type: 'top_up'
      });

      if (!orderRes.success || !orderRes.orderId) {
        setMessage({ type: 'error', text: orderRes.error || 'Failed to initialize payment' });
        return;
      }

      const options = {
        key: orderRes.keyId || initialData.razorpayKeyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'VoicePilot AI',
        description: `AI Calling Minutes Wallet Top-up (₹${topUpAmount})`,
        order_id: orderRes.orderId,
        handler: async function (response: any) {
          setLoadingPlanId('verifying');
          const verifyRes = await verifyRazorpayPaymentAction({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });

          setLoadingPlanId(null);
          if (verifyRes.success) {
            setIsTopUpOpen(false);
            setMessage({ type: 'success', text: verifyRes.message || 'Payment successful!' });
            const mins = verifyRes.minutesGranted || Math.floor(topUpAmount / 5);
            setData(prev => ({
              ...prev,
              balance: prev.balance + mins,
              ledger: [
                {
                  id: response.razorpay_payment_id,
                  type: 'top_up',
                  amount: mins,
                  description: `Razorpay Wallet Top-up (₹${topUpAmount} = ${mins} Mins)`,
                  created_at: new Date().toISOString()
                },
                ...prev.ledger
              ]
            }));
            router.refresh();
          } else {
            setMessage({ type: 'error', text: verifyRes.error || 'Payment verification failed' });
          }
        },
        prefill: {
          name: userProfile.name || undefined,
          email: userProfile.email || undefined,
        },
        theme: {
          color: '#7c3aed'
        }
      };

      const razorpayWindow = new (window as any).Razorpay(options);
      razorpayWindow.open();
    });
  };

  // Open Razorpay Checkout for a one-time 30-day plan purchase.
  const handleRazorpaySubscribe = (planId: string, price: number, planName: string) => {
    if (planId === activePlanId) return;
    setMessage(null);
    setLoadingPlanId(planId);

    startTransition(async () => {
      const orderRes = await createRazorpayOrderAction({
        planId,
        type: 'plan_purchase'
      });

      if (!orderRes.success || !orderRes.orderId) {
        setLoadingPlanId(null);
        setMessage({ type: 'error', text: orderRes.error || 'Failed to initialize plan checkout' });
        return;
      }

      const options = {
        key: orderRes.keyId || initialData.razorpayKeyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'VoicePilot AI',
        description: `${planName} prepaid plan - valid for 30 days`,
        order_id: orderRes.orderId,
        handler: async function (response: any) {
          const verifyRes = await verifyRazorpayPaymentAction({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });

          setLoadingPlanId(null);
          if (verifyRes.success) {
            const selectedPlan = pricingTiers.find(p => p.id === planId) || data.plans?.find(p => p.id === planId);
            const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
            const granted = verifyRes.minutesGranted || (selectedPlan ? (selectedPlan.included_credits || 2000) : 2000);
            setMessage({ type: 'success', text: verifyRes.message || `Successfully activated ${planName}!` });
            setData(prev => ({
              ...prev,
              balance: (prev.balance || 0) + granted,
              subscription: {
                status: 'active',
                plan_id: planId,
                current_period_start: new Date().toISOString(),
                current_period_end: periodEnd,
                plans: selectedPlan
              }
            }));
            router.refresh();
          } else {
            setMessage({ type: 'error', text: verifyRes.error || 'Payment verification failed' });
          }
        },
        modal: {
          ondismiss: function () {
            setLoadingPlanId(null);
          }
        },
        prefill: {
          name: userProfile.name || undefined,
          email: userProfile.email || undefined,
        },
        theme: {
          color: '#7c3aed'
        }
      };

      const razorpayWindow = new (window as any).Razorpay(options);
      razorpayWindow.open();
    });
  };

  // Open Razorpay Checkout for Dedicated Number Purchase
  const handleRazorpayBuyNumber = () => {
    setMessage(null);
    setLoadingPlanId('number_purchase');

    startTransition(async () => {
      const orderRes = await createRazorpayOrderAction({
        type: 'number_purchase'
      });

      if (!orderRes.success || !orderRes.orderId) {
        setLoadingPlanId(null);
        setMessage({ type: 'error', text: orderRes.error || 'Failed to initialize payment' });
        return;
      }

      const options = {
        key: orderRes.keyId || initialData.razorpayKeyId,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'VoicePilot AI',
        description: `Dedicated Phone Number (30 Days)`,
        order_id: orderRes.orderId,
        handler: async function (response: any) {
          const verifyRes = await verifyRazorpayPaymentAction({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });

          setLoadingPlanId(null);
          if (verifyRes.success) {
            setMessage({ type: 'success', text: verifyRes.message || 'Payment successful! Dedicated number line activated.' });
            setData(prev => ({
              ...prev,
              dedicatedNumberEntitlements: (prev.dedicatedNumberEntitlements || 0) + 1,
              activePhoneNumbersCount: (prev.activePhoneNumbersCount || 0) + 1
            }));
            router.refresh();
          } else {
            setMessage({ type: 'error', text: verifyRes.error || 'Payment verification failed' });
          }
        },
        modal: {
          ondismiss: function () {
            setLoadingPlanId(null);
          }
        },
        prefill: {
          name: userProfile.name || undefined,
          email: userProfile.email || undefined,
        },
        theme: {
          color: '#7c3aed'
        }
      };

      const razorpayWindow = new (window as any).Razorpay(options);
      razorpayWindow.open();
    });
  };

  return (
    <div className="space-y-8 w-full pb-16">
      {/* Top Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CreditCard className="w-5 h-5 text-purple-600" />
            <h1 className="text-xl font-bold tracking-tight text-black">Plans & Billing Management</h1>
          </div>
          <p className="text-xs text-neutral-500">
            Select a plan via Razorpay UPI/Cards to activate voice agents, manage AI calling minute credits, and track wallet transactions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-purple-900 text-xs font-bold flex items-center gap-2">
            <PhoneCall className="w-3.5 h-3.5 text-purple-600" />
            <span>Balance: <strong>{Math.floor(data.balance)} AI Mins</strong></span>
          </div>
          <button
            onClick={() => setIsTopUpOpen(true)}
            className="btn-pill-primary rounded-[10px] text-xs px-4 py-2 shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Recharge Mins
          </button>
        </div>
      </div>

      {/* Active Subscription Banner */}
      {hasActiveSub && (
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0 shadow-xs border border-emerald-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-emerald-950 text-sm">
                  Active Plan: {data.subscription?.plans?.name || (data.subscription?.plan_id ? data.subscription.plan_id.toUpperCase().replace('_', ' ') : "Voice Plan")}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-600 text-white shadow-2xs">
                  Active
                </span>
              </div>
              <p className="text-emerald-800 text-xs mt-0.5">
                Valid until <strong>{data.subscription?.current_period_end ? new Date(data.subscription.current_period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "30 Days"}</strong> • Unlimited AI Voice Agents & Full Analytics included.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3.5 py-1.5 rounded-xl bg-white border border-emerald-200 text-emerald-900 font-bold text-xs shadow-2xs">
              {Math.floor(data.balance)} AI Mins Available
            </div>
          </div>
        </div>
      )}

      {/* Expired Subscription Warning Banner */}
      {isExpiredSub && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center text-rose-700 shrink-0 shadow-inner">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-rose-950 text-sm">
                Your {data.subscription?.plans?.name || "Starter"} Plan has Expired
              </p>
              <p className="text-rose-800 text-xs mt-0.5">
                Your remaining wallet balance of <strong>{Math.floor(data.balance)} AI Mins</strong> is preserved. Renew your 30-day plan below to continue active calling.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* No Active Subscription Banner (First-time / No Prior Plan) */}
      {!hasActiveSub && !isExpiredSub && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 flex items-center justify-between gap-4 text-xs font-medium">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>No active plan found. Purchase 30 days of access via Razorpay UPI/Card. Plans renew manually.</span>
          </div>
        </div>
      )}

      {/* Alert Message */}
      {message && (
        <div className={`p-4 rounded-xl flex items-center gap-3 text-xs font-medium ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-700' 
            : 'bg-rose-500/10 border border-rose-500/20 text-rose-700'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Purple Pricing Section */}
      <div className="bg-[#c2b6f4] rounded-3xl p-4 sm:p-8 md:p-12 text-black shadow-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-purple-950 font-extrabold mb-3">
              PRICING
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-black tracking-tight leading-none">
              Simple pricing,<br />no surprises.
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3">
            <p className="text-xs md:text-sm text-purple-950 font-medium leading-relaxed max-w-md md:text-right">
              Choose standalone Telecalling or GetAiPilot all-in-one ecosystem bundles.
            </p>
            {/* Category Toggle Tabs */}
            <div className="inline-flex p-1 rounded-xl bg-black/10 border border-black/10">
              <button
                type="button"
                onClick={() => setPlanCategory('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  planCategory === 'all'
                    ? 'bg-black text-white shadow-sm'
                    : 'text-purple-950 hover:text-black hover:bg-black/5'
                }`}
              >
                All Plans
              </button>
              <button
                type="button"
                onClick={() => setPlanCategory('call')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  planCategory === 'call'
                    ? 'bg-black text-white shadow-sm'
                    : 'text-purple-950 hover:text-black hover:bg-black/5'
                }`}
              >
                Voice Calling Plans ({callPlans.length})
              </button>
              <button
                type="button"
                onClick={() => setPlanCategory('gap')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  planCategory === 'gap'
                    ? 'bg-black text-white shadow-sm'
                    : 'text-purple-950 hover:text-black hover:bg-black/5'
                }`}
              >
                GAP Ecosystem Bundles ({gapPlans.length})
              </button>
            </div>
          </div>
        </div>

        {/* 1. Voice Calling Plans Section */}
        {(planCategory === 'all' || planCategory === 'call') && callPlans.length > 0 && (
          <div className="space-y-4 mb-10">
            <div className="flex items-center justify-between border-b border-black/15 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-black/10">
                  <PhoneCall className="w-4 h-4 text-purple-950" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-black tracking-tight">Voice Calling Plans</h3>
                  <p className="text-[11px] text-purple-950/80 font-medium">Dedicated telecalling minutes, concurrency &amp; call forwarding</p>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider bg-black/10 text-purple-950 font-bold px-2.5 py-0.5 rounded-full">
                Standalone Voice
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {callPlans.map((plan, idx) => renderPlanCard(plan, idx, callPlans))}
            </div>
          </div>
        )}

        {/* 2. GAP Ecosystem Bundles Section */}
        {(planCategory === 'all' || planCategory === 'gap') && gapPlans.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-black/15 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-black/10">
                  <Sparkles className="w-4 h-4 text-purple-950" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-black tracking-tight">GetAiPilot Ecosystem Bundles</h3>
                  <p className="text-[11px] text-purple-950/80 font-medium">Includes official WhatsApp Cloud API, Telegram, Voice Pilot, Social &amp; CRM</p>
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider bg-purple-950 text-white font-bold px-2.5 py-0.5 rounded-full">
                All 5 Tools Included
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch max-w-4xl">
              {gapPlans.map((plan, idx) => renderPlanCard(plan, idx, gapPlans))}
            </div>
          </div>
        )}

        {/* Dedicated Phone Number & Calling Channel Card */}
        <div className="mt-8 rounded-2xl border border-black/15 bg-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm">
          <div className="space-y-2 max-w-2xl text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 border border-purple-300 text-[10px] font-bold text-purple-900 uppercase tracking-wider">
              <PhoneCall className="h-3 w-3 text-purple-700" />
              <span>DEDICATED TELEPHONY INFRASTRUCTURE</span>
            </div>
            <h3 className="text-xl font-extrabold text-black">
              Dedicated Phone Number & Concurrent Calling Channel Plan
            </h3>
            <p className="text-xs text-black/70 leading-relaxed font-normal">
              Add dedicated virtual business numbers (080, 022, 011, or 1800 Toll-Free) and dedicated multi-channel call concurrency for inbound call answering & outbound AI campaigns.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs font-semibold text-black/80">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>1 Dedicated Business Virtual Number</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Dedicated Calling Concurrency Channel</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>TRAI & DLT Compliant SIP Trunking</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Instant Setup & Number Activation</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0 w-full sm:w-auto text-left md:text-right">
            <div>
              <span className="text-3xl font-extrabold text-black">₹1,499</span>
              <span className="text-xs font-semibold text-black/60"> /month</span>
              <p className="text-[11px] text-black/50 font-medium mt-0.5">Per dedicated channel & number</p>
            </div>
            
            {(data.activePhoneNumbersCount ?? 0) > 0 ? (
              <div className="flex flex-col items-start md:items-end gap-2 w-full sm:w-auto text-left md:text-right">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                  <span>Dedicated Line Active</span>
                </div>
                <a
                  href="/dashboard/phone-numbers"
                  className="w-full sm:w-auto inline-flex h-11 items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 text-xs font-bold shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5 mr-2" />
                  Manage Active Line
                </a>
              </div>
            ) : (data.dedicatedNumberEntitlements ?? 0) > 0 ? (
              <div className="w-full sm:w-auto text-center md:text-right">
                <p className="text-[11px] font-bold text-emerald-600 mb-1">
                  You have {data.dedicatedNumberEntitlements} purchased number{data.dedicatedNumberEntitlements !== 1 ? 's' : ''} ready to claim.
                </p>
                <a
                  href="/dashboard/phone-numbers"
                  className="w-full sm:w-auto inline-flex h-11 items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-500 text-white px-6 text-xs font-bold shadow-sm transition-all hover:scale-[1.02]"
                >
                  Claim Your Number
                </a>
              </div>
            ) : expiredPhoneNumbersCount > 0 ? (
              <div className="flex flex-col items-start md:items-end gap-2 w-full sm:w-auto text-left md:text-right">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                  <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                  <span>{expiredPhoneNumbersCount} Dedicated Line{expiredPhoneNumbersCount > 1 ? 's' : ''} Expired</span>
                </div>
                <button
                  disabled={isPending && loadingPlanId === 'number_purchase'}
                  onClick={handleRazorpayBuyNumber}
                  className="w-full sm:w-auto inline-flex h-11 items-center justify-center rounded-full bg-rose-600 hover:bg-rose-700 disabled:bg-neutral-300 disabled:text-neutral-500 text-white px-6 text-xs font-bold shadow-sm transition-all hover:scale-[1.02] cursor-pointer"
                >
                  {(isPending && loadingPlanId === 'number_purchase') ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                  ) : (
                    "Renew Dedicated Number (₹1,499)"
                  )}
                </button>
              </div>
            ) : (
              <button
                disabled={isPending && loadingPlanId === 'number_purchase'}
                onClick={handleRazorpayBuyNumber}
                className="w-full sm:w-auto inline-flex h-11 items-center justify-center rounded-full bg-[#ff4b2f] hover:bg-[#e63e24] disabled:bg-neutral-300 disabled:text-neutral-500 text-white px-6 text-xs font-bold shadow-sm transition-all hover:scale-[1.02]"
              >
                {(isPending && loadingPlanId === 'number_purchase') ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                ) : (
                  "Get Dedicated Number"
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Billing & Wallet History Section */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-purple-600" />
            <h3 className="font-bold text-base text-black">Billing &amp; Transaction History</h3>
          </div>

          <div className="inline-flex max-w-full overflow-x-auto no-scrollbar p-1 bg-surface-soft border border-hairline rounded-xl gap-1">
            <button
              onClick={() => setHistoryTab("payments")}
              className={`flex items-center justify-center whitespace-nowrap gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                historyTab === "payments"
                  ? "bg-white text-black shadow-xs border border-black/5"
                  : "text-neutral-600 hover:text-black"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Payments &amp; Number Orders</span>
              <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${historyTab === 'payments' ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-700'}`}>
                {data.payments?.length || 0}
              </span>
            </button>

            <button
              onClick={() => setHistoryTab("ledger")}
              className={`flex items-center justify-center whitespace-nowrap gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                historyTab === "ledger"
                  ? "bg-white text-black shadow-xs border border-black/5"
                  : "text-neutral-600 hover:text-black"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>AI Minutes Ledger</span>
              <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${historyTab === 'ledger' ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-700'}`}>
                {data.ledger?.length || 0}
              </span>
            </button>
          </div>
        </div>

        {historyTab === "payments" ? (
          <div className="bg-white border border-hairline rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[650px]">
                <thead className="bg-surface-soft text-neutral-600 border-b border-hairline font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5">Date &amp; Time</th>
                    <th className="p-3.5">Order Type</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5">Payment Reference</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {(!data.payments || data.payments.length === 0) ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-neutral-400 font-medium">
                        No payment transactions logged yet.
                      </td>
                    </tr>
                  ) : (
                    data.payments.map((item: any) => {
                      const isNumber = item.purchase_type === 'number_purchase';
                      const isPlan = item.purchase_type === 'plan_purchase';
                      const isPaid = item.status === 'completed';
                      const amt = (item.amount_paise / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

                      return (
                        <tr key={item.id} className="hover:bg-surface-soft/50 transition-colors">
                          <td className="p-3.5 text-neutral-500 font-mono">
                            {new Date(item.paid_at || item.created_at).toLocaleString()}
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${
                              isNumber 
                                ? "bg-purple-100 text-purple-800 border border-purple-200" 
                                : isPlan 
                                ? "bg-blue-100 text-blue-800 border border-blue-200"
                                : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            }`}>
                              {isNumber ? "Dedicated Number" : isPlan ? "Plan Subscription" : "Wallet Top-up"}
                            </span>
                          </td>
                          <td className="p-3.5 text-black font-medium">
                            {isNumber ? (
                              <span className="flex items-center gap-1.5 font-semibold text-purple-900">
                                <PhoneCall className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                                Dedicated Telephony Line (30 Days)
                              </span>
                            ) : isPlan ? (
                              <span>{item.plans?.name || 'VoicePilot Plan'} Subscription</span>
                            ) : (
                              <span>AI Calling Minutes Top-up</span>
                            )}
                          </td>
                          <td className="p-3.5 font-mono text-[11px] text-neutral-600">
                            {item.razorpay_payment_id || item.razorpay_order_id || '—'}
                          </td>
                          <td className="p-3.5 font-mono font-bold text-neutral-900">
                            {amt}
                          </td>
                          <td className="p-3.5 text-right">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isPaid
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-emerald-600' : 'bg-amber-600'}`}></span>
                              {isPaid ? "Paid" : "Pending"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-hairline rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[550px]">
                <thead className="bg-surface-soft text-neutral-600 border-b border-hairline font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5">Date &amp; Time</th>
                    <th className="p-3.5">Transaction Type</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5 text-right">Minutes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {data.ledger.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-neutral-400 font-medium">
                        No wallet transactions logged yet.
                      </td>
                    </tr>
                  ) : (
                    data.ledger.map((item) => {
                      const isPositive = Number(item.amount) > 0;
                      return (
                        <tr key={item.id} className="hover:bg-surface-soft/50 transition-colors">
                          <td className="p-3.5 text-neutral-500 font-mono">
                            {new Date(item.created_at).toLocaleString()}
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              isPositive 
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                : "bg-neutral-100 text-neutral-700 border border-neutral-200"
                            }`}>
                              {isPositive ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                              {item.type.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="p-3.5 text-black font-medium">
                            {item.description || 'System voice call usage'}
                          </td>
                          <td className={`p-3.5 text-right font-mono font-bold ${isPositive ? "text-emerald-600" : "text-black"}`}>
                            {isPositive ? `+${item.amount}` : `${item.amount}`} Mins
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Top Up Modal */}
      {isTopUpOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white border border-hairline rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-6 text-black">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                Recharge AI Calling Minutes (Razorpay UPI/Cards)
              </h3>
              <button 
                onClick={() => setIsTopUpOpen(false)}
                className="text-neutral-400 hover:text-black text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-semibold text-neutral-700">
                Select Recharge Amount (INR ₹)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[500, 1000, 2500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmount(amt)}
                    className={`py-3 rounded-xl border text-xs font-bold transition-all ${
                      topUpAmount === amt
                        ? "border-purple-600 bg-purple-50 text-purple-900 shadow-sm"
                        : "border-hairline text-neutral-700 hover:bg-surface-soft"
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-soft space-y-1.5 text-xs border border-hairline">
              <div className="flex justify-between text-neutral-600">
                <span>Recharge Amount:</span>
                <span className="font-bold text-black">₹{topUpAmount}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Estimated AI Calling Minutes:</span>
                <span className="font-bold text-emerald-600">~{Math.floor(topUpAmount / 5)} Minutes</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTopUpOpen(false)}
                className="flex-1 py-3.5 px-4 rounded-xl border border-hairline text-xs font-semibold hover:bg-surface-soft text-neutral-700 whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleRazorpayTopUp}
                className="flex-[2] py-3.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : `Pay ₹${topUpAmount} via Razorpay`}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
