import React, { useState, useEffect, useRef } from "react";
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
  ServerCrash,
  Users,
  Check,
  ChevronDown,
  SlidersHorizontal,
  FileText,
  ArrowUpRight,
  Sparkles,
  MessageCircle,
} from "lucide-react";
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
import { getDemoApiHeaders, getDemoApiUrl } from "@/lib/demoApi";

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
const VOICEPILOT_SITE_URL = (
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_MAIN_SITE_URL || "https://voice.getaipilot.online"
)
  .trim()
  .replace(/\/+$/, "");
const GETAIPILOT_SITE_URL = "https://getaipilot.in";

function formatDisplayPhone(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+91") && cleaned.length === 13) {
    return `+91 ${cleaned.slice(3, 8)} ${cleaned.slice(8)}`;
  }
  return cleaned || rawPhone;
}

interface PillDropdownOption {
  value: string;
  label: string;
}

interface PillDropdownProps {
  id: string;
  value: string;
  options: PillDropdownOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  leadingIcon?: React.ReactNode;
  menuClassName?: string;
  triggerClassName?: string;
}

function PillDropdown({
  id,
  value,
  options,
  onChange,
  disabled,
  invalid,
  leadingIcon,
  menuClassName = "",
  triggerClassName = "",
}: PillDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const selected = options.find((opt) => opt.value === value) || options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-full bg-[#f8f9fa] border text-left text-xs sm:text-sm font-semibold text-black transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-60 ${
          leadingIcon ? "pl-10 pr-3.5" : "px-3.5 sm:px-4"
        } ${
          invalid
            ? "border-red-500 bg-red-50/30"
            : open
              ? "border-black ring-2 ring-black/15"
              : "border-black/15 hover:border-black/35"
        } ${triggerClassName}`}
      >
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40">
            {leadingIcon}
          </span>
        )}
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-black/55 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={id}
          className={`absolute left-0 z-50 mt-2 max-h-60 w-full overflow-y-auto rounded-[20px] border border-black/15 bg-white p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.12)] ${menuClassName}`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-black text-white"
                    : "text-black/85 hover:bg-[#f7f6f0]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-block-lime" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AiDemoLandingClient() {
  const searchParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();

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
          const statusRes = await fetch(
            getDemoApiUrl(`/status?callId=${encodeURIComponent(activeCallId)}`),
            { headers: getDemoApiHeaders(false) }
          ).then((r) => r.json());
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

  const handleRefreshPhoneStatus = async () => {
    if (checkingPhoneStatus) return;
    setCheckingPhoneStatus(true);
    setBannerError("");

    try {
      const res = await fetch(getDemoApiUrl("/eligibility"), {
        method: "POST",
        headers: getDemoApiHeaders(true),
        body: JSON.stringify({
          country_code: countryCode,
          phone_number: phoneNumber,
        }),
      }).then((r) => r.json());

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
      const res = await fetch(getDemoApiUrl("/call"), {
        method: "POST",
        headers: getDemoApiHeaders(true),
        body: JSON.stringify({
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
        }),
      }).then((r) => r.json());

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
            res.error || "All 3 free demo calls have already been used for this mobile number."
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

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-black font-sans selection:bg-block-lime selection:text-black">
      {/* Focused Distraction-Free Brand Bar (Zero Main Website Navigation & Zero Login) */}
      <header className="sticky top-1.5 sm:top-2 z-40 mx-auto w-full max-w-[1280px] px-3 sm:px-8">
        <div className="flex h-12 sm:h-16 items-center justify-between rounded-full border border-white/75 bg-white/85 px-3.5 sm:px-4 py-1.5 sm:py-2 shadow-[0_10px_35px_rgba(0,0,0,0.06)] backdrop-blur-2xl ring-1 ring-black/5">
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="GAP VoicePilot Logo"
              width={36}
              height={36}
              className="h-7 w-7 sm:h-9 sm:w-9 object-contain"
            />
            <span className="text-base sm:text-xl font-extrabold tracking-tight text-black flex items-center gap-1">
              <span>GAP</span>
              <span className="font-array font-bold text-[#ff4b2f]">VoicePilot</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-3 sm:px-8 pt-2.5 sm:pt-8 pb-6 sm:pb-10">
        {/* Dedicated Conversion Registration Form */}
        <section className="mx-auto max-w-2xl">
          <div id="ai-demo-form" ref={formCardRef} className="w-full scroll-mt-24">
            <div className="rounded-[22px] sm:rounded-[24px] border border-black/10 bg-white p-3.5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
              <div className="flex items-center justify-between gap-2 sm:gap-3 border-b border-black/8 pb-2.5 sm:pb-3.5 mb-2.5 sm:mb-4">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-xl font-bold tracking-tight text-black">
                    Get My Free AI Demo
                  </h2>
                  {status !== "initiated" && (
                    <p className="mt-0.5 text-[11px] sm:text-xs text-black/65">
                      No account needed. Up to 3 free 60-second calls per mobile number.
                    </p>
                  )}
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f7f6f0] border border-black/10 px-2.5 py-0.5 font-mono text-[10px] sm:text-[11px] font-semibold text-black/80">
                  <Clock className="h-3 w-3 text-[#ff4b2f]" />
                  60s FREE
                </span>
              </div>

              {/* STATE: Dedicated Confirmation State (Zero redirects to main website) */}
              {status === "initiated" && confirmation && (
                <div className="py-2 space-y-3.5" role="status" aria-live="polite">
                  {!callEnded ? (
                    <>
                      <div className="rounded-[24px] bg-[#f7f6f0] border border-black/10 p-6 text-center space-y-4">
                        <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff4b2f] opacity-25" />
                          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#ff4b2f] text-white">
                            <PhoneCall className="h-6 w-6" />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="text-xl sm:text-2xl font-bold text-black">
                            Your Personalized Demo Call Is Being Initiated
                          </h3>
                          <p className="text-sm text-black/75">
                            Dialing{" "}
                            <span className="font-mono font-bold text-black">
                              {formatDisplayPhone(confirmation.phone)}
                            </span>{" "}
                            from{" "}
                            <span className="font-mono font-semibold text-black">
                              {DEMO_CALLER_DISPLAY}
                            </span>
                            . Please answer when your phone rings.
                          </p>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-full bg-white border border-black/10 px-4 py-1.5 font-mono text-xs font-bold text-black">
                          <Clock className="h-3.5 w-3.5 text-[#ff4b2f]" />
                          <span>Call duration cap: {secondsRemaining}s remaining</span>
                        </div>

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
                    </>
                  ) : (
                    <div className="space-y-2.5 sm:space-y-3">
                      {/* Compact Completion Summary Banner */}
                      <div className="rounded-[18px] sm:rounded-[20px] bg-[#f7f6f0] border border-black/10 p-3 sm:p-4 space-y-2 sm:space-y-3">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-lg font-bold text-black leading-tight">
                              Your AI Demo Call Is Complete
                            </h3>
                            <p className="text-[11px] sm:text-sm text-black/75 truncate">
                              Thank you,{" "}
                              <span className="font-semibold text-black">
                                {confirmation.customer_name}
                              </span>{" "}
                              — 60s demo for{" "}
                              <span className="font-semibold text-black">
                                {confirmation.business_name}
                              </span>{" "}
                              concluded.
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[10px] sm:text-[11px] font-medium">
                          <span className="rounded-full bg-white border border-black/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-black">
                            <span className="text-black/50">Niche:</span>{" "}
                            <span className="font-bold text-[#d93620]">{confirmation.niche}</span>
                          </span>
                          <span className="rounded-full bg-white border border-black/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-black">
                            <span className="text-black/50">Goal:</span>{" "}
                            <span className="font-bold">{confirmation.goal}</span>
                          </span>
                          <span className="rounded-full bg-white border border-black/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-black">
                            <span className="text-black/50">Lang:</span>{" "}
                            <span className="font-bold">{confirmation.language}</span>
                          </span>
                        </div>
                      </div>

                      {/* Primary Platform: GAP VoicePilot */}
                      <div className="rounded-[18px] sm:rounded-[20px] bg-black text-white p-3.5 sm:p-5 space-y-2 sm:space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                          <h4 className="text-sm sm:text-lg font-bold text-white leading-snug">
                            Build &amp; Launch Your Own AI Voice Agent
                          </h4>
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-block-lime">
                            <Sparkles className="h-3 w-3" />
                            GAP VoicePilot
                          </span>
                        </div>

                        <p className="text-[11px] sm:text-xs text-white/80 leading-relaxed">
                          Create 24/7 Hindi, English &amp; Hinglish AI voice agents, run outbound
                          campaigns, and connect your CRM on{" "}
                          <span className="font-semibold text-white">voice.getaipilot.online</span>.
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <a
                            href={GETAIPILOT_SITE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#ff4b2f] hover:bg-[#e63e24] px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white transition-colors"
                          >
                            <span>Explore GetAiPilot</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                          <a
                            href={`${VOICEPILOT_SITE_URL}/pricing`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-white transition-colors"
                          >
                            <span>View Pricing</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                          <a
                            href={`${VOICEPILOT_SITE_URL}/signup`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-white/25 hover:bg-white/10 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-white transition-colors"
                          >
                            <span>Create Account</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      {/* Support Section */}
                      <div className="rounded-[16px] sm:rounded-[18px] bg-block-lime/45 border border-black/10 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                        <div>
                          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/60">
                            Need Support?
                          </p>
                          <p className="text-[11px] sm:text-sm text-black/80 mt-0.5 leading-snug">
                            Questions or want custom AI setup? Call or message our support team directly.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                          <a
                            href={`https://wa.me/917777891004?text=${encodeURIComponent(
                              `Hi! I just tried the AI Voice Demo for ${confirmation.business_name} (${confirmation.niche}) and would like to know more about GetAiPilot & VoicePilot.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white transition-colors"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp Support</span>
                          </a>
                          <a
                            href="tel:+917777891004"
                            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-black hover:bg-black/85 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>+91 77778 91004</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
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
                        This mobile number has already used all 3 free AI demos
                      </h3>
                      <p className="text-xs sm:text-sm text-black/70 leading-relaxed">
                        Each mobile number is eligible for up to 3 free 60-second personalized AI demos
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
                  <div className="grid grid-cols-12 gap-2.5 sm:gap-4">
                    <div className="col-span-5 space-y-1.5">
                      <label
                        htmlFor="ai-demo-country-code"
                        className="block text-xs font-bold text-black"
                      >
                        Country Code <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <PillDropdown
                        id="ai-demo-country-code"
                        value={countryCode}
                        disabled={status === "submitting"}
                        invalid={Boolean(fieldErrors.country_code)}
                        menuClassName="min-w-[215px]"
                        options={DEMO_COUNTRY_CODES.map((c) => ({
                          value: c.code,
                          label: c.label,
                        }))}
                        onChange={(val) => {
                          setCountryCode(val);
                          clearFieldError("country_code");
                          clearFieldError("phone_number");
                        }}
                      />
                      {fieldErrors.country_code && (
                        <p className="text-xs font-medium text-red-600 pl-2">
                          {fieldErrors.country_code}
                        </p>
                      )}
                    </div>

                    <div className="col-span-7 space-y-1.5">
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
                      <PillDropdown
                        id="ai-demo-niche"
                        value={niche}
                        disabled={status === "submitting"}
                        invalid={Boolean(fieldErrors.niche)}
                        leadingIcon={<Briefcase className="h-4 w-4" />}
                        options={DEMO_NICHE_PRESETS.map((preset) => ({
                          value: preset.id,
                          label: preset.label,
                        }))}
                        onChange={(val) => handleNicheChange(val)}
                      />
                      {fieldErrors.niche && (
                        <p className="text-xs font-medium text-red-600 pl-2">{fieldErrors.niche}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="ai-demo-goal" className="block text-xs font-bold text-black">
                        Primary Demo Goal <span className="text-[#ff4b2f]">*</span>
                      </label>
                      <PillDropdown
                        id="ai-demo-goal"
                        value={goal}
                        disabled={status === "submitting"}
                        invalid={Boolean(fieldErrors.goal)}
                        leadingIcon={<Target className="h-4 w-4" />}
                        options={DEMO_GOAL_OPTIONS.map((opt) => ({
                          value: opt,
                          label: opt,
                        }))}
                        onChange={(val) => {
                          setGoal(val);
                          clearFieldError("goal");
                          clearFieldError("custom_goal");
                        }}
                      />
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
                        Up to 3 free demos per mobile number (60s each)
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
