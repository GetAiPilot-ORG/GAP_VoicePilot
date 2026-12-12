"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  PhoneCall,
  Phone,
  User as UserIcon,
  Building2,
  Briefcase,
  Target,
  Globe2,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Radio,
  ServerCrash,
  Users,
  Check,
  SlidersHorizontal,
  FileText,
  AudioWaveform,
  MessageSquareText,
  Workflow,
  Sparkles,
} from "lucide-react";
import {
  checkAnonymousPhoneDemoEligibilityAction,
  triggerAnonymousAiDemoCallAction,
} from "@/app/actions/demoCall";
import {
  DEMO_COUNTRY_CODES,
  DEMO_NICHE_PRESETS,
  DEMO_GOAL_OPTIONS,
  DEMO_LANGUAGE_OPTIONS,
  validateDemoLandingInput,
  type DemoLanguage,
} from "@/lib/demoNiche";
import {
  resolveDemoLanguageFromQuery,
  resolveDemoNichePresetFromQuery,
} from "@/lib/demoLandingUrl";
import { PrimaryButton } from "@/components/ui/primary-button";

type AiDemoStatus =
  | "ready"
  | "submitting"
  | "initiated"
  | "already_used"
  | "call_active"
  | "busy"
  | "service_unavailable"
  | "needs_reconciliation"
  | "error";

interface ActiveCallConfirmation {
  customer_name: string;
  business_name: string;
  niche: string;
  goal: string;
  language: string;
  phone: string;
  callId: string | null;
}

const DEMO_CALLER_DISPLAY = "080-3700-6328";
const DEMO_MAX_SECONDS = 60;

const CONVERSION_PILLARS = [
  {
    icon: MessageSquareText,
    bg: "bg-block-lime",
    title: "Personalized AI conversations",
    description:
      "Speaks with your exact business name, offerings, and call objective from the first second.",
  },
  {
    icon: Sparkles,
    bg: "bg-block-lilac",
    title: "Industry-specific responses",
    description:
      "Handles real buyer questions across clinics, real estate, autos, insurance, finance, and custom niches.",
  },
  {
    icon: AudioWaveform,
    bg: "bg-block-mint",
    title: "Natural voice interaction",
    description:
      "Ultra-low latency streaming voice tuned for fluent English, Hindi, and Hinglish phone calls.",
  },
  {
    icon: Workflow,
    bg: "bg-block-coral",
    title: "Automated business conversations",
    description:
      "Qualifies leads, books appointments, follows up with prospects, and answers customer queries 24/7.",
  },
];

function formatDisplayPhone(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+91") && cleaned.length === 13) {
    return `+91 ${cleaned.slice(3, 8)} ${cleaned.slice(8)}`;
  }
  return cleaned || rawPhone;
}

export function AiDemoLandingClient() {
  const searchParams = useSearchParams();

  // Initial URL query prefill support for ad campaigns (e.g. /ai-demo?niche=Dental+Clinic&lang=Hinglish)
  const initialNiche = resolveDemoNichePresetFromQuery(searchParams.get("niche"));
  const initialPreset =
    DEMO_NICHE_PRESETS.find((p) => p.id === initialNiche) || DEMO_NICHE_PRESETS[0];
  const initialLanguage = resolveDemoLanguageFromQuery(searchParams.get("lang"));

  // Form state — 7 required + 2 optional fields (no account creation or login required)
  const [customerName, setCustomerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [niche, setNiche] = useState<string>(initialPreset.id);
  const [customNiche, setCustomNiche] = useState("");
  const [goal, setGoal] = useState<string>(initialPreset.defaultGoal);
  const [customGoal, setCustomGoal] = useState("");
  const [language, setLanguage] = useState<DemoLanguage>(initialLanguage);
  const [services, setServices] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");

  // Submission & server-enforced mobile-number eligibility state
  const [status, setStatus] = useState<AiDemoStatus>("ready");
  const [checkingPhoneStatus, setCheckingPhoneStatus] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState("");
  const [confirmation, setConfirmation] = useState<ActiveCallConfirmation | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(DEMO_MAX_SECONDS);
  const [callEnded, setCallEnded] = useState(false);

  const submitLockRef = useRef(false);
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const selectedPreset =
    DEMO_NICHE_PRESETS.find((p) => p.id === niche) || DEMO_NICHE_PRESETS[0];

  // Countdown + real-time call status polling once initiated
  useEffect(() => {
    if (status !== "initiated" || callEnded) return;

    const countdown = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    let elapsed = 0;
    const activeCallId = confirmation?.callId || null;

    const poller = setInterval(async () => {
      elapsed += 3;
      if (activeCallId) {
        try {
          const { getCallStatusAction } = await import("@/app/actions/calls");
          const statusRes = await getCallStatusAction(activeCallId);
          if (statusRes.isEnded) {
            setCallEnded(true);
            setSecondsRemaining(0);
            clearInterval(poller);
            clearInterval(countdown);
            return;
          }
        } catch {
          // Retry next tick
        }
      }

      if (elapsed >= 66) {
        setCallEnded(true);
        setSecondsRemaining(0);
        clearInterval(poller);
        clearInterval(countdown);
      }
    }, 3000);

    return () => {
      clearInterval(countdown);
      clearInterval(poller);
    };
  }, [status, confirmation?.callId, callEnded]);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleNicheChange = (nextNiche: string, shouldFocus = false) => {
    setNiche(nextNiche);
    const preset = DEMO_NICHE_PRESETS.find((p) => p.id === nextNiche);
    if (preset) {
      setGoal(preset.defaultGoal);
      setCustomGoal("");
    }
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.niche;
      delete next.custom_niche;
      delete next.goal;
      delete next.custom_goal;
      return next;
    });
    if (shouldFocus) {
      formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => nameInputRef.current?.focus(), 400);
    }
  };

  const scrollToForm = () => {
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => nameInputRef.current?.focus(), 400);
  };

  const handleRefreshPhoneStatus = async () => {
    if (checkingPhoneStatus) return;
    setCheckingPhoneStatus(true);
    setBannerError("");

    try {
      const res = await checkAnonymousPhoneDemoEligibilityAction({
        country_code: countryCode,
        phone_number: phoneNumber,
      });

      if (res.isEligible) {
        setStatus("ready");
        return;
      }

      if (res.reason === "call_active") {
        setStatus("call_active");
      } else if (res.reason === "reconciliation_pending") {
        setStatus("needs_reconciliation");
      } else if (res.reason === "service_unavailable") {
        setStatus("service_unavailable");
        setBannerError(
          res.error || "Demo verification service is temporarily unavailable. Please retry."
        );
      } else if (res.reason === "already_used") {
        setStatus("already_used");
      } else {
        setStatus("ready");
      }
    } catch {
      setStatus("service_unavailable");
      setBannerError("Demo verification service is temporarily unreachable. Please retry.");
    } finally {
      setCheckingPhoneStatus(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Strict double-submission protection
    if (submitLockRef.current || status === "submitting" || status === "initiated") {
      return;
    }

    setBannerError("");

    const validation = validateDemoLandingInput({
      customer_name: customerName,
      business_name: businessName,
      country_code: countryCode,
      phone_number: phoneNumber,
      niche,
      custom_niche: customNiche,
      services,
      additional_context: additionalContext,
      goal,
      custom_goal: customGoal,
      language,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setBannerError(validation.firstError || "Please complete all required fields.");
      return;
    }

    setFieldErrors({});
    submitLockRef.current = true;
    setStatus("submitting");

    try {
      const res = await triggerAnonymousAiDemoCallAction({
        customer_name: customerName.trim(),
        business_name: businessName.trim(),
        country_code: countryCode,
        phone_number: phoneNumber.trim(),
        niche,
        custom_niche: niche === "Other" ? customNiche.trim() : undefined,
        services: services.trim() || undefined,
        additional_context: additionalContext.trim() || undefined,
        goal,
        custom_goal: goal === "Custom" ? customGoal.trim() : undefined,
        language,
      });

      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          setBannerError(res.error || "Please review the highlighted fields.");
          setStatus("ready");
          submitLockRef.current = false;
          return;
        }

        if (res.reconciliationPending) {
          // Never auto-retry ambiguous failures
          setBannerError(
            res.error ||
              "We sent your request, but the telephony network timed out confirming it. Automatic retry is paused to prevent duplicate calls."
          );
          setStatus("needs_reconciliation");
          submitLockRef.current = false;
          return;
        }

        if (res.callActive) {
          setBannerError(
            res.error ||
              "A live demo call is already in progress for this mobile number."
          );
          setStatus("call_active");
          submitLockRef.current = false;
          return;
        }

        if (res.busy) {
          setBannerError(
            res.error ||
              "All 3 live demo lines are currently active. Your free demo is still available — please try again in 30 seconds."
          );
          setStatus("busy");
          submitLockRef.current = false;
          return;
        }

        if (res.dbFailed) {
          setBannerError(
            res.error ||
              "Demo reservation service is temporarily unavailable. No call was placed."
          );
          setStatus("service_unavailable");
          submitLockRef.current = false;
          return;
        }

        if (res.phoneUsed || res.demoEligible === false) {
          setBannerError(
            res.error || "A free demo call has already been used for this mobile number."
          );
          setStatus("already_used");
          submitLockRef.current = false;
          return;
        }

        setBannerError(
          res.error || "Could not initiate your demo call. Please verify your mobile number."
        );
        setStatus("error");
        submitLockRef.current = false;
        return;
      }

      // Dedicated confirmation state — stays on /ai-demo (zero main-site redirects)
      setSecondsRemaining(DEMO_MAX_SECONDS);
      setCallEnded(false);
      setConfirmation({
        customer_name: res.nicheContext?.customer_name || customerName.trim(),
        business_name: res.nicheContext?.business_name || businessName.trim(),
        niche: res.nicheContext?.niche || (niche === "Other" ? customNiche.trim() : niche),
        goal: res.nicheContext?.goal || (goal === "Custom" ? customGoal.trim() : goal),
        language: res.nicheContext?.language || language,
        phone: res.phone || `${countryCode}${phoneNumber}`,
        callId: res.callId || null,
      });
      setStatus("initiated");
      submitLockRef.current = false;
    } catch {
      setBannerError(
        "A network error occurred while reaching the calling service. Please check your connection and try again."
      );
      setStatus("error");
      submitLockRef.current = false;
    }
  };

  const previewBusiness =
    businessName.trim() || selectedPreset.placeholderBusiness.replace(/^e\.g\.\s*/i, "");
  const previewNiche =
    niche === "Other" ? customNiche.trim() || "Custom Industry" : selectedPreset.label;
  const previewGoal = goal === "Custom" ? customGoal.trim() || "Custom Goal" : goal;
  const previewCaller = customerName.trim() || "there";

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-black font-sans selection:bg-block-lime selection:text-black">
      {/* Focused Distraction-Free Brand Bar (Zero Main Website Navigation & Zero Login) */}
      <header className="sticky top-2 z-40 mx-auto w-full max-w-[1280px] px-4 sm:px-8">
        <div className="flex h-16 items-center justify-between rounded-full border border-white/75 bg-white/85 px-4 py-2 shadow-[0_10px_35px_rgba(0,0,0,0.06)] backdrop-blur-2xl ring-1 ring-black/5">
          <div className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/logo.png"
              alt="GAP VoicePilot Logo"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
              priority
            />
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-black flex items-center gap-1">
              <span>GAP</span>
              <span className="font-array font-bold text-[#ff4b2f]">VoicePilot</span>
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#f7f6f0] border border-black/10 px-3 sm:px-3.5 py-1.5 font-mono text-xs font-semibold text-black/80">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="sm:hidden">60s FREE</span>
            <span className="hidden sm:inline">FREE 60s LIVE DEMO</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 sm:px-8 pt-8 sm:pt-12 pb-16 space-y-16 sm:space-y-20">
        {/* Hero + Dedicated Conversion Registration Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Ad Hero + CTA + Live Call Persona Preview */}
          <div className="lg:col-span-5 space-y-7 pt-1">
            <div className="space-y-4">
              <h1 className="text-balance font-display text-[clamp(2.85rem,5.4vw,4.75rem)] font-normal leading-[0.94] tracking-[-0.03em] text-black">
                Experience Your Own{" "}
                <span className="font-array text-[#ff4b2f]">AI Calling Agent.</span>
              </h1>
              <p className="text-base sm:text-lg font-normal leading-relaxed text-black/75 max-w-xl">
                Tell us your business name, industry niche, and goal — no account or sign-up
                needed. Within seconds, GAP VoicePilot calls your phone live as an AI agent tailored
                specifically to your business.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PrimaryButton
                type="button"
                onClick={scrollToForm}
                className="h-12 min-w-[220px]"
              >
                Get My Free AI Demo
              </PrimaryButton>
            </div>

            {/* Live Call Persona Preview Console */}
            <div className="rounded-[24px] bg-[#0c192c] p-5 sm:p-6 text-white border border-black/15">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-block-lime text-black">
                    <Radio className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      Live Demo Agent Preview
                    </p>
                    <p className="font-mono text-xs text-white/65 truncate">
                      {DEMO_CALLER_DISPLAY} • 60s CAP
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-block-lime">
                  <span className="h-1.5 w-1.5 rounded-full bg-block-lime animate-pulse" />
                  ISOLATED
                </span>
              </div>

              <div className="mt-4 space-y-2.5 font-mono text-xs">
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                  <span className="text-white/55">BUSINESS</span>
                  <span className="text-right font-semibold text-white truncate max-w-[65%]">
                    {previewBusiness}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                  <span className="text-white/55">NICHE</span>
                  <span className="text-right font-semibold text-block-lime truncate max-w-[65%]">
                    {previewNiche}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2">
                  <span className="text-white/55">GOAL</span>
                  <span className="text-right font-semibold text-white/90 truncate max-w-[65%]">
                    {previewGoal}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-white/55">LANGUAGE</span>
                  <span className="text-right font-semibold text-block-lilac">{language}</span>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-white/[0.06] p-3.5 text-xs leading-relaxed text-white/85">
                &ldquo;Namaste <span className="font-semibold text-white">{previewCaller}</span>!
                Calling for{" "}
                <span className="font-semibold text-block-lime">{previewBusiness}</span> (
                {previewNiche}) — ready to demonstrate{" "}
                <span className="font-semibold text-white">{previewGoal.toLowerCase()}</span> in{" "}
                {language}.&rdquo;
              </div>
            </div>

            {/* Quick Industry Preset Switcher */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-black/65">Quick-fill your industry:</p>
              <div className="flex flex-wrap gap-2">
                {DEMO_NICHE_PRESETS.map((preset) => {
                  const active = niche === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleNicheChange(preset.id, false)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-black text-white border-black"
                          : "bg-white text-black/80 border-black/15 hover:border-black/40"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Registration Form Shell */}
          <div id="ai-demo-form" ref={formCardRef} className="lg:col-span-7 w-full scroll-mt-24">
            <div className="rounded-[28px] border border-black/10 bg-white p-6 sm:p-8 lg:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
              <div className="flex items-start justify-between gap-3 border-b border-black/8 pb-5 mb-6">
                <div className="min-w-0">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-black">
                    Get My Free AI Demo
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-black/65">
                    No account needed. 1 free personalized 60-second phone call per mobile number.
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f7f6f0] border border-black/10 px-3 py-1 font-mono text-xs font-semibold text-black/80">
                  <Clock className="h-3.5 w-3.5 text-[#ff4b2f]" />
                  60s FREE
                </span>
              </div>

              {/* STATE: Dedicated Confirmation State (Zero redirects to main website) */}
              {status === "initiated" && confirmation && (
                <div className="py-4 space-y-6" role="status" aria-live="polite">
                  <div className="rounded-[24px] bg-[#f7f6f0] border border-black/10 p-6 text-center space-y-4">
                    <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
                      {!callEnded && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff4b2f] opacity-25" />
                      )}
                      <div
                        className={`relative flex h-14 w-14 items-center justify-center rounded-full text-white ${
                          callEnded ? "bg-emerald-600" : "bg-[#ff4b2f]"
                        }`}
                      >
                        {callEnded ? (
                          <CheckCircle2 className="h-7 w-7" />
                        ) : (
                          <PhoneCall className="h-6 w-6" />
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xl sm:text-2xl font-bold text-black">
                        {callEnded
                          ? "Your AI Demo Call Is Complete"
                          : "Your Personalized Demo Call Is Being Initiated"}
                      </h3>
                      <p className="text-sm text-black/75">
                        {callEnded ? (
                          <>
                            Thank you,{" "}
                            <span className="font-semibold text-black">
                              {confirmation.customer_name}
                            </span>
                            . Your 60-second personalized demo for{" "}
                            <span className="font-semibold text-black">
                              {confirmation.business_name}
                            </span>{" "}
                            has concluded.
                          </>
                        ) : (
                          <>
                            Dialing{" "}
                            <span className="font-mono font-bold text-black">
                              {formatDisplayPhone(confirmation.phone)}
                            </span>{" "}
                            from{" "}
                            <span className="font-mono font-semibold text-black">
                              {DEMO_CALLER_DISPLAY}
                            </span>
                            . Please answer when your phone rings.
                          </>
                        )}
                      </p>
                    </div>

                    {!callEnded && (
                      <div className="inline-flex items-center gap-2 rounded-full bg-white border border-black/10 px-4 py-1.5 font-mono text-xs font-bold text-black">
                        <Clock className="h-3.5 w-3.5 text-[#ff4b2f]" />
                        <span>Call duration cap: {secondsRemaining}s remaining</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-left">
                      <div className="rounded-2xl bg-white border border-black/8 p-3">
                        <p className="font-mono text-xs uppercase tracking-wider text-black/50">
                          Business
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-black truncate">
                          {confirmation.business_name}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white border border-black/8 p-3">
                        <p className="font-mono text-xs uppercase tracking-wider text-black/50">
                          Industry Niche
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#d93620] truncate">
                          {confirmation.niche}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white border border-black/8 p-3">
                        <p className="font-mono text-xs uppercase tracking-wider text-black/50">
                          Primary Goal
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-black truncate">
                          {confirmation.goal}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white border border-black/8 p-3">
                        <p className="font-mono text-xs uppercase tracking-wider text-black/50">
                          Language
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-black">
                          {confirmation.language}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-block-lime/55 border border-black/10 p-4 text-xs sm:text-sm text-black/85 leading-relaxed">
                    <span className="font-bold text-black">During the call:</span> Test the AI like
                    a real customer of{" "}
                    <span className="font-semibold">{confirmation.business_name}</span> — ask about
                    services, pricing, or booking a slot.
                  </div>
                </div>
              )}

              {/* STATE: Active Demo Call In Progress for This Mobile Number */}
              {status === "call_active" && (
                <div className="py-4 space-y-5" role="status" aria-live="polite">
                  <div className="rounded-[24px] bg-block-lime/50 border border-black/10 p-5 flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black text-block-lime">
                      <PhoneCall className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-black">
                        A demo call is already active for this mobile number
                      </h3>
                      <p className="text-xs sm:text-sm text-black/75 leading-relaxed">
                        {bannerError ||
                          "A live AI demo call is currently in progress on this mobile number. Please answer your phone or wait for the current 60-second session to finish."}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={checkingPhoneStatus}
                    onClick={() => void handleRefreshPhoneStatus()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-5 text-xs font-bold text-black hover:bg-black/5 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${checkingPhoneStatus ? "animate-spin" : ""}`} />
                    <span>Refresh Call Status</span>
                  </button>
                </div>
              )}

              {/* STATE: Mobile Number Already Used (Permanent Server-Side Lock) */}
              {status === "already_used" && (
                <div className="py-4 space-y-5" role="status" aria-live="polite">
                  <div className="rounded-[24px] bg-[#f7f6f0] border border-black/10 p-5 flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 border border-amber-200 text-amber-800">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-black">
                        This mobile number has already received its free AI demo
                      </h3>
                      <p className="text-xs sm:text-sm text-black/70 leading-relaxed">
                        Each mobile number is eligible for one free 60-second personalized AI demo
                        call across all browsers and devices.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBannerError("");
                      setStatus("ready");
                    }}
                    className="inline-flex h-11 items-center justify-center rounded-full border border-black/15 bg-white px-5 text-xs font-bold text-black hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    Enter a Different Mobile Number
                  </button>
                </div>
              )}

              {/* STATE: Ambiguous Failure Reconciliation (Never Auto-Retry) */}
              {status === "needs_reconciliation" && (
                <div className="py-4 space-y-5" role="alert" aria-live="polite">
                  <div className="rounded-[24px] bg-amber-50 border border-amber-200 p-5 flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-black">
                        Demo Call Pending Verification
                      </h3>
                      <p className="text-xs sm:text-sm text-black/75 leading-relaxed">
                        {bannerError ||
                          "Your demo call request was submitted, but the telephony network timed out confirming it. Automatic retry is paused so your phone is never called twice."}
                      </p>
                      <p className="text-xs text-black/60">
                        Please keep your phone nearby for 60 seconds in case the call rings, or
                        check status once verification completes.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={checkingPhoneStatus}
                    onClick={() => void handleRefreshPhoneStatus()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-5 text-xs font-bold text-black hover:bg-black/5 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${checkingPhoneStatus ? "animate-spin" : ""}`} />
                    <span>Check Verification Status</span>
                  </button>
                </div>
              )}

              {/* STATE: 3 Concurrent Lines Busy */}
              {status === "busy" && (
                <div className="py-4 space-y-5" role="alert" aria-live="polite">
                  <div className="rounded-[24px] bg-[#fff5f3] border border-[#ff4b2f]/25 p-5 flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff4b2f]/10 text-[#d93620]">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-black">
                        All 3 Live Demo Lines Are Currently Busy
                      </h3>
                      <p className="text-xs sm:text-sm text-black/75 leading-relaxed">
                        {bannerError ||
                          "Three businesses are experiencing their live demo right now. Your free demo has not been used — please retry in 30 seconds."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBannerError("");
                      setStatus("ready");
                    }}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-black text-white text-sm font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Return to Form &amp; Try Again</span>
                  </button>
                </div>
              )}

              {/* STATE: Database / Service Temporarily Unavailable (Fail-Closed) */}
              {status === "service_unavailable" && (
                <div className="py-4 space-y-5" role="alert" aria-live="polite">
                  <div className="rounded-[24px] bg-red-50 border border-red-200 p-5 flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                      <ServerCrash className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-black">
                        Demo Service Temporarily Unavailable
                      </h3>
                      <p className="text-xs sm:text-sm text-black/75 leading-relaxed">
                        {bannerError ||
                          "Our reservation check is temporarily unavailable. No call was placed and your mobile number remains eligible."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBannerError("");
                      setStatus("ready");
                    }}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-black text-white text-sm font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Return to Form &amp; Retry</span>
                  </button>
                </div>
              )}

              {/* STATE: Form Ready / Submitting / Validation Error */}
              {(status === "ready" || status === "submitting" || status === "error") && (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  {bannerError && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2.5"
                    >
                      <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{bannerError}</span>
                    </div>
                  )}

                  {/* Row 1: Customer Name + Business Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="ai-demo-name" className="block text-xs font-bold text-black">
                        Customer Name <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <div className="relative">
                        <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                        <input
                          ref={nameInputRef}
                          id="ai-demo-name"
                          name="customer_name"
                          type="text"
                          required
                          autoComplete="name"
                          maxLength={50}
                          value={customerName}
                          disabled={status === "submitting"}
                          onChange={(e) => {
                            setCustomerName(e.target.value);
                            clearFieldError("customer_name");
                          }}
                          placeholder="e.g. Rahul Sharma"
                          aria-invalid={Boolean(fieldErrors.customer_name)}
                          aria-describedby={
                            fieldErrors.customer_name ? "err-customer-name" : undefined
                          }
                          className={`w-full h-11 pl-10 pr-4 rounded-full bg-[#f8f9fa] border text-sm font-medium text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all disabled:opacity-60 ${
                            fieldErrors.customer_name
                              ? "border-red-500 bg-red-50/30"
                              : "border-black/15"
                          }`}
                        />
                      </div>
                      {fieldErrors.customer_name && (
                        <p id="err-customer-name" className="text-xs font-medium text-red-600 pl-2">
                          {fieldErrors.customer_name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="ai-demo-business"
                        className="block text-xs font-bold text-black"
                      >
                        Business Name <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                        <input
                          id="ai-demo-business"
                          name="business_name"
                          type="text"
                          required
                          autoComplete="organization"
                          maxLength={60}
                          value={businessName}
                          disabled={status === "submitting"}
                          onChange={(e) => {
                            setBusinessName(e.target.value);
                            clearFieldError("business_name");
                          }}
                          placeholder={selectedPreset.placeholderBusiness}
                          aria-invalid={Boolean(fieldErrors.business_name)}
                          aria-describedby={
                            fieldErrors.business_name ? "err-business-name" : undefined
                          }
                          className={`w-full h-11 pl-10 pr-4 rounded-full bg-[#f8f9fa] border text-sm font-medium text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all disabled:opacity-60 ${
                            fieldErrors.business_name
                              ? "border-red-500 bg-red-50/30"
                              : "border-black/15"
                          }`}
                        />
                      </div>
                      {fieldErrors.business_name && (
                        <p id="err-business-name" className="text-xs font-medium text-red-600 pl-2">
                          {fieldErrors.business_name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Country Code + Mobile Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-5 space-y-1.5">
                      <label
                        htmlFor="ai-demo-country-code"
                        className="block text-xs font-bold text-black"
                      >
                        Country Code <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <select
                        id="ai-demo-country-code"
                        name="country_code"
                        required
                        value={countryCode}
                        disabled={status === "submitting"}
                        onChange={(e) => {
                          setCountryCode(e.target.value);
                          clearFieldError("country_code");
                          clearFieldError("phone_number");
                        }}
                        aria-invalid={Boolean(fieldErrors.country_code)}
                        className={`w-full h-11 px-4 rounded-full bg-[#f8f9fa] border text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-black transition-all cursor-pointer disabled:opacity-60 ${
                          fieldErrors.country_code
                            ? "border-red-500 bg-red-50/30"
                            : "border-black/15"
                        }`}
                      >
                        {DEMO_COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.country_code && (
                        <p className="text-xs font-medium text-red-600 pl-2">
                          {fieldErrors.country_code}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-7 space-y-1.5">
                      <label htmlFor="ai-demo-phone" className="block text-xs font-bold text-black">
                        Mobile Number <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                        <input
                          id="ai-demo-phone"
                          name="phone_number"
                          type="tel"
                          required
                          autoComplete="tel-national"
                          value={phoneNumber}
                          disabled={status === "submitting"}
                          onChange={(e) => {
                            setPhoneNumber(e.target.value);
                            clearFieldError("phone_number");
                          }}
                          placeholder={countryCode === "+91" ? "98765 43210" : "Phone number"}
                          aria-invalid={Boolean(fieldErrors.phone_number)}
                          aria-describedby={
                            fieldErrors.phone_number ? "err-phone-number" : undefined
                          }
                          className={`w-full h-11 pl-10 pr-4 rounded-full bg-[#f8f9fa] border text-sm font-mono font-medium text-black placeholder:font-sans placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all disabled:opacity-60 ${
                            fieldErrors.phone_number
                              ? "border-red-500 bg-red-50/30"
                              : "border-black/15"
                          }`}
                        />
                      </div>
                      {fieldErrors.phone_number && (
                        <p id="err-phone-number" className="text-xs font-medium text-red-600 pl-2">
                          {fieldErrors.phone_number}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Business Niche + Primary Demo Goal */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="ai-demo-niche" className="block text-xs font-bold text-black">
                        Business Niche <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <div className="relative">
                        <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                        <select
                          id="ai-demo-niche"
                          name="niche"
                          required
                          value={niche}
                          disabled={status === "submitting"}
                          onChange={(e) => handleNicheChange(e.target.value)}
                          aria-invalid={Boolean(fieldErrors.niche)}
                          className={`w-full h-11 pl-10 pr-4 rounded-full bg-[#f8f9fa] border text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-black transition-all cursor-pointer disabled:opacity-60 ${
                            fieldErrors.niche ? "border-red-500 bg-red-50/30" : "border-black/15"
                          }`}
                        >
                          {DEMO_NICHE_PRESETS.map((preset) => (
                            <option key={preset.id} value={preset.id}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      {fieldErrors.niche && (
                        <p className="text-xs font-medium text-red-600 pl-2">{fieldErrors.niche}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ai-demo-goal" className="block text-xs font-bold text-black">
                        Primary Demo Goal <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <div className="relative">
                        <Target className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                        <select
                          id="ai-demo-goal"
                          name="goal"
                          required
                          value={goal}
                          disabled={status === "submitting"}
                          onChange={(e) => {
                            setGoal(e.target.value);
                            clearFieldError("goal");
                            clearFieldError("custom_goal");
                          }}
                          aria-invalid={Boolean(fieldErrors.goal)}
                          className={`w-full h-11 pl-10 pr-4 rounded-full bg-[#f8f9fa] border text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-black transition-all cursor-pointer disabled:opacity-60 ${
                            fieldErrors.goal ? "border-red-500 bg-red-50/30" : "border-black/15"
                          }`}
                        >
                          {DEMO_GOAL_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                      {fieldErrors.goal && (
                        <p className="text-xs font-medium text-red-600 pl-2">{fieldErrors.goal}</p>
                      )}
                    </div>
                  </div>

                  {/* Conditional Custom Niche / Custom Goal Inputs */}
                  {(niche === "Other" || goal === "Custom") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {niche === "Other" && (
                        <div className={goal === "Custom" ? "space-y-1.5" : "sm:col-span-2 space-y-1.5"}>
                          <label
                            htmlFor="ai-demo-custom-niche"
                            className="block text-xs font-bold text-black"
                          >
                            Custom Business Niche <span className="text-[#ff4b2f]">*</span>
                          </label>
                          <input
                            id="ai-demo-custom-niche"
                            name="custom_niche"
                            type="text"
                            required
                            maxLength={45}
                            value={customNiche}
                            disabled={status === "submitting"}
                            onChange={(e) => {
                              setCustomNiche(e.target.value);
                              clearFieldError("custom_niche");
                            }}
                            placeholder="e.g. Solar Rooftop, Car Detailing, Immigration"
                            aria-invalid={Boolean(fieldErrors.custom_niche)}
                            className={`w-full h-11 px-4 rounded-full bg-[#f8f9fa] border text-sm font-medium text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all disabled:opacity-60 ${
                              fieldErrors.custom_niche
                                ? "border-red-500 bg-red-50/30"
                                : "border-black/15"
                            }`}
                          />
                          {fieldErrors.custom_niche && (
                            <p className="text-xs font-medium text-red-600 pl-2">
                              {fieldErrors.custom_niche}
                            </p>
                          )}
                        </div>
                      )}

                      {goal === "Custom" && (
                        <div className={niche === "Other" ? "space-y-1.5" : "sm:col-span-2 space-y-1.5"}>
                          <label
                            htmlFor="ai-demo-custom-goal"
                            className="block text-xs font-bold text-black"
                          >
                            Custom Demo Goal <span className="text-[#ff4b2f]">*</span>
                          </label>
                          <input
                            id="ai-demo-custom-goal"
                            name="custom_goal"
                            type="text"
                            required
                            maxLength={80}
                            value={customGoal}
                            disabled={status === "submitting"}
                            onChange={(e) => {
                              setCustomGoal(e.target.value);
                              clearFieldError("custom_goal");
                            }}
                            placeholder="e.g. Confirm event RSVP & share venue directions"
                            aria-invalid={Boolean(fieldErrors.custom_goal)}
                            className={`w-full h-11 px-4 rounded-full bg-[#f8f9fa] border text-sm font-medium text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all disabled:opacity-60 ${
                              fieldErrors.custom_goal
                                ? "border-red-500 bg-red-50/30"
                                : "border-black/15"
                            }`}
                          />
                          {fieldErrors.custom_goal && (
                            <p className="text-xs font-medium text-red-600 pl-2">
                              {fieldErrors.custom_goal}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Row 4: Preferred Language */}
                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-black">
                      <Globe2 className="h-3.5 w-3.5 text-black/55" />
                      <span>
                        Preferred Language <span className="text-[#ff4b2f]">*</span>
                      </span>
                    </span>
                    <div
                      className="grid grid-cols-3 gap-2 h-11"
                      role="radiogroup"
                      aria-label="Preferred language"
                    >
                      {DEMO_LANGUAGE_OPTIONS.map((lang) => {
                        const active = language === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={status === "submitting"}
                            onClick={() => {
                              setLanguage(lang);
                              clearFieldError("language");
                            }}
                            className={`rounded-full text-xs sm:text-sm font-bold border transition-all cursor-pointer disabled:opacity-60 ${
                              active
                                ? "bg-black text-white border-black"
                                : "bg-[#f8f9fa] text-black/75 border-black/15 hover:bg-black/5"
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                    {fieldErrors.language && (
                      <p className="text-xs font-medium text-red-600 pl-2">
                        {fieldErrors.language}
                      </p>
                    )}
                  </div>

                  {/* Row 5: Optional Key Services */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="ai-demo-services"
                      className="flex items-center justify-between text-xs font-bold text-black"
                    >
                      <span>
                        Key Services{" "}
                        <span className="font-normal text-black/50">(optional)</span>
                      </span>
                      <span className="font-mono text-xs font-normal text-black/45">
                        {services.length}/160
                      </span>
                    </label>
                    <div className="relative">
                      <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
                      <input
                        id="ai-demo-services"
                        name="services"
                        type="text"
                        maxLength={160}
                        value={services}
                        disabled={status === "submitting"}
                        onChange={(e) => setServices(e.target.value)}
                        placeholder={selectedPreset.defaultServices}
                        className="w-full h-11 pl-10 pr-4 rounded-full bg-[#f8f9fa] border border-black/15 text-sm font-medium text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Row 6: Optional Additional Business Context */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="ai-demo-context"
                      className="flex items-center justify-between text-xs font-bold text-black"
                    >
                      <span>
                        Additional Business Context{" "}
                        <span className="font-normal text-black/50">(optional)</span>
                      </span>
                      <span className="font-mono text-xs font-normal text-black/45">
                        {additionalContext.length}/140
                      </span>
                    </label>
                    <div className="relative">
                      <FileText className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-black/40" />
                      <textarea
                        id="ai-demo-context"
                        name="additional_context"
                        rows={2}
                        maxLength={140}
                        value={additionalContext}
                        disabled={status === "submitting"}
                        onChange={(e) => setAdditionalContext(e.target.value)}
                        placeholder="e.g. Clinic open 9 AM–8 PM in Indiranagar, consultation fee ₹500"
                        className="w-full pl-10 pr-4 py-2.5 rounded-[20px] bg-[#f8f9fa] border border-black/15 text-sm font-medium text-black placeholder:text-black/40 focus:outline-none focus:ring-2 focus:ring-black transition-all resize-none disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className="group inline-flex h-[52px] w-full items-center justify-between rounded-full bg-[#ff4b2f] hover:bg-[#e63e24] text-white pl-6 pr-2 shadow-[0_10px_28px_rgba(255,75,47,0.24)] transition-all duration-200 hover:scale-[1.005] active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4b2f] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span className="flex-1 text-center font-bold text-sm tracking-wide">
                        {status === "submitting"
                          ? "Initiating Your Personalized Demo Call..."
                          : "Get My Free AI Demo"}
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[2.5px] border-[#ff4b2f] bg-white transition-transform duration-200 group-hover:translate-x-0.5">
                        {status === "submitting" ? (
                          <Loader2 className="h-4 w-4 animate-spin text-[#ff4b2f]" />
                        ) : (
                          <PhoneCall className="h-4 w-4 text-[#ff4b2f]" />
                        )}
                      </span>
                    </button>

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-black/55">
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-3.5 w-3.5 text-[#d93620]" />
                        No login or card required
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#d93620]" />
                        1 free demo per mobile number
                      </span>
                      <span className="font-mono text-black/75">
                        Caller: {DEMO_CALLER_DISPLAY}
                      </span>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Focused 4-Pillar Conversion Value Section */}
        <section aria-label="What you will experience">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display text-[clamp(2.1rem,3.6vw,3.15rem)] font-normal leading-[1.04] tracking-[-0.03em] text-black">
              Built to sound like your best caller from day one
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONVERSION_PILLARS.map((pillar) => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className={`${pillar.bg} rounded-[24px] border border-black/10 p-6 flex flex-col justify-between min-h-[196px]`}
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black text-white">
                    <IconComp className="h-4 w-4" />
                  </span>
                  <div className="mt-6 space-y-1.5">
                    <h3 className="text-base font-bold tracking-tight text-black">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-black/80">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Minimal Standalone Footer (Zero Distraction Links) */}
      <footer className="border-t border-black/10 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-black/60">
          <div className="flex items-center gap-2">
            <span className="font-bold text-black">GAP VoicePilot</span>
            <span>•</span>
            <span>Personalized Live AI Voice Demo</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-emerald-700 font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>ISOLATED PER-CALL AI • 60s FREE DEMO</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default AiDemoLandingClient;
