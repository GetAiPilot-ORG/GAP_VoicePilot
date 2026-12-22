"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  PhoneCall,
  Play,
  Square,
  Lock,
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  Phone,
  CheckCircle2,
  AlertCircle,
  X,
  Volume2,
  VolumeX,
  ArrowRight,
  ShieldCheck,
  Building2,
  Briefcase,
  Target,
  Globe2,
  Loader2,
  ExternalLink,
} from "@/components/ui/icons";
import {
  checkDemoEligibilityAction,
  triggerOneTimeDemoCallAction,
} from "@/app/actions/demoCall";
import {
  DEMO_NICHE_PRESETS,
  DEMO_GOAL_OPTIONS,
  DEMO_LANGUAGE_OPTIONS,
  type DemoLanguage,
} from "@/lib/demoNiche";

export interface LiveAgentDemoSectionProps {
  user?: User | null;
  assistantId?: string;
  className?: string;
}

export interface AgentCardConfig {
  id: string;
  industry: string;
  tag: string;
  title: string;
  description: string;
  sampleText: string;
  voiceGender: "female" | "male";
  accent: string;
  orbGradient: string;
  audioUrl: string;
  defaultPresetId: string;
  defaultLanguage: DemoLanguage;
}

export const AGENT_CARDS: AgentCardConfig[] = [
  {
    id: "hospitality-hindi",
    industry: "front desk & hospitality.",
    tag: "FRONT DESK",
    title: "Aarti",
    description:
      "Handles front-desk inquiries, forwards calls, and books visitor appointments in clear, natural Hindi.",
    sampleText:
      "Namaste! Welcome to GAP Studio. How can I assist with your room reservation or direct your call today?",
    voiceGender: "female",
    accent: "Hindi (Female)",
    orbGradient: "from-emerald-400 via-teal-500 to-emerald-600",
    audioUrl:
      "https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/hi-IN-Aarti-General-Audio.wav",
    defaultPresetId: "Hotel & Hospitality",
    defaultLanguage: "Hinglish",
  },
  {
    id: "support-hindi",
    industry: "customer support.",
    tag: "24/7 SUPPORT",
    title: "Arjun",
    description:
      "Polite customer support specialist that resolves product queries and tracks delivery orders in natural Hindi.",
    sampleText:
      "Namaste Amit Ji! I can help check your active delivery status or update your order address immediately.",
    voiceGender: "male",
    accent: "Hindi (Male)",
    orbGradient: "from-blue-500 via-indigo-500 to-sky-600",
    audioUrl:
      "https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/hi-IN-Arjun-General-Audio.wav",
    defaultPresetId: "E-commerce & Retail",
    defaultLanguage: "Hinglish",
  },
  {
    id: "collections-hindi",
    industry: "EMI & debt recovery.",
    tag: "COLLECTIONS",
    title: "Aarav",
    description:
      "Polite, compliant EMI recovery assistant that negotiates payment dates in natural Hindi.",
    sampleText:
      "Namaste Mr. Sharma, this is an automated courtesy reminder regarding your EMI payment of four thousand five hundred rupees due tomorrow.",
    voiceGender: "male",
    accent: "Hindi (Male)",
    orbGradient: "from-slate-700 via-neutral-800 to-black",
    audioUrl:
      "https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/hi-IN-Aarav-General-Audio.wav",
    defaultPresetId: "Financial Services",
    defaultLanguage: "Hinglish",
  },
  {
    id: "insurance-english",
    industry: "insurance.",
    tag: "INSURANCE & CLAIMS",
    title: "Aarti",
    description:
      "Automates FNOL claims intake, policy inquiries, and instant coverage verification in Indian English.",
    sampleText:
      "Hello! Calling from GAP VoicePilot. I can assist you with your vehicle claim status or policy renewal right now.",
    voiceGender: "female",
    accent: "Indian English (Female)",
    orbGradient: "from-amber-400 via-orange-500 to-amber-600",
    audioUrl:
      "https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/en-IN-Aarti-General-Audio.wav",
    defaultPresetId: "Insurance",
    defaultLanguage: "English",
  },
  {
    id: "financial-english",
    industry: "financial services.",
    tag: "FINANCIAL SERVICES",
    title: "Arjun",
    description:
      "Qualifies loan applicants, verifies income eligibility, and books advisor appointments in Indian English.",
    sampleText:
      "Hello Rohan! Thank you for requesting information on our personal loan rates. Are you looking to borrow for home renovation or business expansion?",
    voiceGender: "male",
    accent: "Indian English (Male)",
    orbGradient: "from-[#ff4b2f] via-rose-500 to-red-600",
    audioUrl:
      "https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/en-IN-Arjun-General-Audio.wav",
    defaultPresetId: "Financial Services",
    defaultLanguage: "English",
  },
  {
    id: "sales-english",
    industry: "lead generation & sales.",
    tag: "LEAD GENERATION",
    title: "Aarav",
    description:
      "Identifies customer needs, schedules sales demos, and routes high-intent prospects in Indian English.",
    sampleText:
      "Hello! I can help you schedule a demo with our technical expert or answer any questions about our subscription pricing.",
    voiceGender: "male",
    accent: "Indian English (Male)",
    orbGradient: "from-purple-500 via-violet-600 to-indigo-700",
    audioUrl:
      "https://ai.azure.com/speechassetscache/ttsvoice/Masterpieces/en-IN-Aarav-General-Audio.wav",
    defaultPresetId: "Agency / B2B SaaS",
    defaultLanguage: "English",
  },
];

export function LiveAgentDemoSection({
  user,
  assistantId,
  className = "",
}: LiveAgentDemoSectionProps) {
  const pathname = usePathname();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [showCallModal, setShowCallModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  const [checkingEligibility, setCheckingEligibility] = useState<boolean>(false);
  const [isEligible, setIsEligible] = useState<boolean>(true);
  const [ineligibleReason, setIneligibleReason] = useState<string>("");

  const [customerName, setCustomerName] = useState<string>("");
  const [businessName, setBusinessName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [niche, setNiche] = useState<string>(DEMO_NICHE_PRESETS[0].id);
  const [customNiche, setCustomNiche] = useState<string>("");
  const [services, setServices] = useState<string>("");
  const [goal, setGoal] = useState<string>(DEMO_NICHE_PRESETS[0].defaultGoal);
  const [language, setLanguage] = useState<DemoLanguage>("Hinglish");

  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [callStatus, setCallStatus] = useState<"idle" | "connecting" | "ringing" | "success" | "error">("idle");
  const [callError, setCallError] = useState<string>("");
  const [dispatchedSummary, setDispatchedSummary] = useState<{
    business_name: string;
    niche: string;
    language: string;
  } | null>(null);
  const [configuredId, setConfiguredId] = useState<string>(assistantId || "");

  const activeCard = AGENT_CARDS[activeIndex];
  const selectedPreset =
    DEMO_NICHE_PRESETS.find((p) => p.id === niche) || DEMO_NICHE_PRESETS[0];
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const authReturnTarget = encodeURIComponent(`${pathname || "/"}#live-demo`);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (!configuredId && typeof window !== "undefined") {
      const envId = process.env.NEXT_PUBLIC_DEMO_ASSISTANT_ID || "";
      if (envId) setConfiguredId(envId);
    }
  }, [configuredId]);

  useEffect(() => {
    if (showCallModal || showAuthModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showCallModal, showAuthModal]);

  useEffect(() => {
    if (!showCallModal || !user) return;
    let isMounted = true;

    const loadEligibility = async () => {
      setCheckingEligibility(true);
      try {
        const res = await checkDemoEligibilityAction();
        if (!isMounted) return;

        setIsEligible(res.isEligible);
        setIneligibleReason(res.reason || "");

        if (res.name) {
          setCustomerName((prev) => prev || res.name || "");
        }
        if (res.phone) {
          setCustomerPhone((prev) => prev || res.phone || "");
        }
      } catch (err) {
        if (isMounted) console.warn("Failed to check demo eligibility:", err);
      } finally {
        if (isMounted) setCheckingEligibility(false);
      }
    };

    void loadEligibility();
    return () => {
      isMounted = false;
    };
  }, [showCallModal, user]);

  const handlePrevCard = () => {
    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlayingAudio(false);
    }
    setActiveIndex((prev) => (prev === 0 ? AGENT_CARDS.length - 1 : prev - 1));
  };

  const handleNextCard = () => {
    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlayingAudio(false);
    }
    setActiveIndex((prev) => (prev === AGENT_CARDS.length - 1 ? 0 : prev + 1));
  };

  const togglePlayAudioSample = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    if (typeof window === "undefined") return;

    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlayingAudio(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const audio = new Audio(activeCard.audioUrl);
    audioRef.current = audio;

    audio.onended = () => setIsPlayingAudio(false);
    audio.onerror = () => setIsPlayingAudio(false);

    setIsPlayingAudio(true);
    audio.play().catch((err) => {
      console.warn("Audio playback failed or was interrupted:", err);
      setIsPlayingAudio(false);
    });
  };

  const handleNicheChange = (nextNiche: string) => {
    setNiche(nextNiche);
    const preset = DEMO_NICHE_PRESETS.find((p) => p.id === nextNiche);
    if (preset) {
      setGoal(preset.defaultGoal);
    }
  };

  const handleInitiateCallTrigger = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const cardPreset =
      DEMO_NICHE_PRESETS.find((p) => p.id === activeCard.defaultPresetId) ||
      DEMO_NICHE_PRESETS[0];

    setNiche(cardPreset.id);
    setCustomNiche("");
    setGoal(cardPreset.defaultGoal);
    setLanguage(activeCard.defaultLanguage);
    setCallStatus("idle");
    setCallError("");
    setDispatchedSummary(null);
    setShowCallModal(true);
  };

  const handleDispatchCall = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setShowCallModal(false);
      setShowAuthModal(true);
      return;
    }

    if (isCalling) return;

    if (!businessName.trim()) {
      setCallError("Please enter your business name so our AI agent can speak for your brand.");
      setCallStatus("error");
      return;
    }

    if (niche === "Other" && !customNiche.trim()) {
      setCallError("Please specify your custom business niche.");
      setCallStatus("error");
      return;
    }

    const cleanPhone = customerPhone.replace(/[^\d+]/g, "");
    if (!cleanPhone || cleanPhone.replace(/\D/g, "").length < 10) {
      setCallError("Please enter a valid 10-digit mobile phone number.");
      setCallStatus("error");
      return;
    }

    setIsCalling(true);
    setCallStatus("connecting");
    setCallError("");

    try {
      setCallStatus("ringing");
      const res = await triggerOneTimeDemoCallAction({
        phone_number: cleanPhone,
        customer_name: customerName.trim() || undefined,
        business_name: businessName.trim(),
        niche,
        custom_niche: niche === "Other" ? customNiche.trim() : undefined,
        services: services.trim() || undefined,
        goal,
        language,
      });

      if (res.needAuth) {
        setShowCallModal(false);
        setShowAuthModal(true);
        return;
      }

      if (res.success) {
        setCallStatus("success");
        setIsEligible(false);
        if (res.nicheContext) {
          setDispatchedSummary({
            business_name: res.nicheContext.business_name,
            niche: res.nicheContext.niche,
            language: res.nicheContext.language,
          });
        }
      } else {
        if (res.demoEligible === false) {
          setIsEligible(false);
          setIneligibleReason("already_used");
        }
        setCallStatus("error");
        setCallError(res.error || "Unable to dispatch call. Verify phone format (+91...).");
      }
    } catch (err: any) {
      setCallStatus("error");
      setCallError(err?.message || "Failed to connect to telephony backend.");
    } finally {
      setIsCalling(false);
    }
  };

  return (
    <section
      id="live-demo"
      className={`relative w-full bg-[#f7f6f0] py-16 sm:py-24 text-black ${className}`}
    >
      <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-black leading-[1.08]">
              Voice AI for <br />
              <span className="text-[#ff4b2f] transition-all font-array">
                {activeCard.industry}
              </span>
            </h2>

            <p className="mt-6 text-base sm:text-lg font-light leading-relaxed text-black/75 max-w-md">
              Built for high-stakes phone calls where security and trust actually matter.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <button
                type="button"
                onClick={handleInitiateCallTrigger}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-black px-7 text-sm font-bold text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98] cursor-pointer"
              >
                <span>Book a call</span>
              </button>

              <button
                type="button"
                onClick={togglePlayAudioSample}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-black/15 bg-white px-6 text-sm font-semibold text-black transition-all hover:bg-black/5 cursor-pointer"
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX className="h-4 w-4 text-[#ff4b2f]" />
                    <span>Stop Sample</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-black" />
                    <span>Listen to Voice Sample</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs font-mono font-medium text-black/60">
              <span className="font-bold text-black tracking-tight">598,740,444</span>
              <span>calls resolved to date</span>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
            <div className="relative flex items-center justify-center w-full min-h-[380px] sm:min-h-[420px]">
              <button
                type="button"
                onClick={handlePrevCard}
                aria-label="Previous voice agent"
                className="absolute -left-2 sm:left-0 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-md border border-black/10 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="relative w-full max-w-[290px] sm:max-w-[320px] h-[340px] sm:h-[370px] flex items-center justify-center">
                {AGENT_CARDS.map((card, idx) => {
                  const isCurrent = idx === activeIndex;
                  const isPrev = idx === (activeIndex === 0 ? AGENT_CARDS.length - 1 : activeIndex - 1);
                  const isNext = idx === (activeIndex === AGENT_CARDS.length - 1 ? 0 : activeIndex + 1);

                  if (!isCurrent && !isPrev && !isNext) return null;

                  let transformClasses = "scale-90 opacity-40 z-0 pointer-events-none";
                  if (isCurrent) {
                    transformClasses = "scale-100 opacity-100 z-20 shadow-xl border border-black/15";
                  } else if (isPrev) {
                    transformClasses = "-translate-x-12 scale-90 opacity-60 z-10 border border-black/10 pointer-events-none";
                  } else if (isNext) {
                    transformClasses = "translate-x-12 scale-90 opacity-60 z-10 border border-black/10 pointer-events-none";
                  }

                  return (
                    <div
                      key={card.id}
                      className={`absolute inset-0 flex flex-col items-center justify-between rounded-[24px] bg-white p-7 text-center transition-all duration-500 ease-out ${transformClasses}`}
                    >
                      <div className="w-full flex flex-col items-center">
                        <div
                          onClick={isCurrent ? togglePlayAudioSample : undefined}
                          className={`relative flex h-32 w-32 sm:h-36 sm:w-36 items-center justify-center rounded-full bg-gradient-to-tr ${card.orbGradient} shadow-md my-3 transition-transform duration-300 ${
                            isCurrent ? "cursor-pointer hover:scale-105" : ""
                          }`}
                        >
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-sm">
                            {isCurrent && isPlayingAudio ? (
                              <Square className="h-5 w-5 text-black fill-black" />
                            ) : (
                              <Play className="h-6 w-6 text-black fill-black ml-0.5" />
                            )}
                          </div>
                        </div>

                        <span className="mt-2 text-xs font-mono font-bold uppercase tracking-widest text-black/50">
                          GAP VOICEPILOT
                        </span>

                        <h3 className="mt-1 text-xl font-bold tracking-tight text-black">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-xs font-light text-black/70 leading-relaxed max-w-[220px]">
                          {card.description}
                        </p>
                      </div>

                      <div className="w-full pt-3 border-t border-black/5 flex items-center justify-center gap-1.5 text-xs font-mono font-semibold text-black/60">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#ff4b2f]" />
                        <span>{card.accent}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNextCard}
                aria-label="Next voice agent"
                className="absolute -right-2 sm:right-0 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-md border border-black/10 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleInitiateCallTrigger}
              className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-black/70 hover:text-black transition-colors cursor-pointer"
            >
              <span className="text-[#ff4b2f]">➤</span>
              <span>Click to speak with an agent</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Dynamic Niche Call Dispatch Modal Dialog */}
      {showCallModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => {
            if (!isCalling) {
              setShowCallModal(false);
              setCallStatus("idle");
              setCallError("");
            }
          }}
        >
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[28px] border border-black/10 bg-white p-6 sm:p-8 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setShowCallModal(false);
                setCallStatus("idle");
                setCallError("");
              }}
              aria-label="Close modal"
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-black hover:bg-black/10 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5 pr-8">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white">
                <PhoneCall className="h-5 w-5 text-[#d8f5a2]" />
              </span>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-black">
                  Try Live Personalized AI Call
                </h3>
                <p className="text-xs text-black/60 font-normal">
                  60-second demo customized for your business &amp; niche
                </p>
              </div>
            </div>

            {checkingEligibility ? (
              <div className="py-10 text-center space-y-3">
                <Loader2 className="h-7 w-7 text-[#ff4b2f] animate-spin mx-auto" />
                <p className="text-xs font-medium text-black/60">
                  Checking demo call eligibility...
                </p>
              </div>
            ) : !isEligible && callStatus !== "success" ? (
              <div className="mt-6 space-y-5">
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#f7f6f0] border border-black/10">
                  <div className="h-10 w-10 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                      {ineligibleReason === "reconciliation_pending"
                        ? "CALL RECONCILIATION PENDING"
                        : ineligibleReason === "call_active"
                        ? "DEMO CALL ACTIVE"
                        : "1 FREE DEMO USED"}
                    </span>
                    <h4 className="text-sm font-bold text-black">
                      {ineligibleReason === "reconciliation_pending"
                        ? "Your previous demo call request is being verified."
                        : ineligibleReason === "call_active"
                        ? "A live demo call is currently in progress."
                        : "Your free personalized demo call has already been used."}
                    </h4>
                  </div>
                </div>

                <p className="text-xs text-black/65 leading-relaxed">
                  To build unlimited niche AI voice agents, assign dedicated numbers, and launch outbound campaigns, open your console dashboard or explore plans.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href="/demo#pricing"
                    onClick={() => setShowCallModal(false)}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-[#ff4b2f] hover:bg-[#e63e24] text-white text-xs font-bold shadow-sm transition-all"
                  >
                    View Pricing Plans
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setShowCallModal(false)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-black/15 bg-white hover:bg-black/5 text-black text-xs font-bold transition-all"
                  >
                    <span>Open Console</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDispatchCall} className="mt-5 flex flex-col gap-3.5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      Your Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="e.g. Rahul Sharma"
                        value={customerName}
                        maxLength={50}
                        disabled={isCalling}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-full border border-black/15 bg-[#f8f9fa] pl-4 pr-9 py-2.5 text-xs font-medium text-black placeholder:text-black/40 transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 disabled:opacity-60"
                      />
                      <UserIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/30" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      Mobile Phone <span className="text-[#ff4b2f]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={customerPhone}
                        disabled={isCalling}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full rounded-full border border-black/15 bg-[#f8f9fa] pl-4 pr-9 py-2.5 text-xs font-mono font-medium text-black placeholder:text-black/40 transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 disabled:opacity-60"
                      />
                      <Phone className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/30" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      Business Name <span className="text-[#ff4b2f]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder={selectedPreset.placeholderBusiness}
                        value={businessName}
                        maxLength={60}
                        disabled={isCalling}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full rounded-full border border-black/15 bg-[#f8f9fa] pl-4 pr-9 py-2.5 text-xs font-medium text-black placeholder:text-black/40 transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 disabled:opacity-60"
                      />
                      <Building2 className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-black/30" />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      Business Niche <span className="text-[#ff4b2f]">*</span>
                    </label>
                    <div className="relative">
                      <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black/35" />
                      <select
                        value={niche}
                        disabled={isCalling}
                        onChange={(e) => handleNicheChange(e.target.value)}
                        className="w-full rounded-full border border-black/15 bg-[#f8f9fa] pl-9 pr-4 py-2.5 text-xs font-semibold text-black transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 cursor-pointer disabled:opacity-60"
                      >
                        {DEMO_NICHE_PRESETS.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {niche === "Other" && (
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      Custom Niche <span className="text-[#ff4b2f]">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Solar Rooftop, Car Detailing, Immigration"
                      value={customNiche}
                      maxLength={45}
                      disabled={isCalling}
                      onChange={(e) => setCustomNiche(e.target.value)}
                      className="w-full rounded-full border border-black/15 bg-[#f8f9fa] px-4 py-2.5 text-xs font-medium text-black placeholder:text-black/40 transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 disabled:opacity-60"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      Agent Goal
                    </label>
                    <div className="relative">
                      <Target className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black/35" />
                      <select
                        value={goal}
                        disabled={isCalling}
                        onChange={(e) => setGoal(e.target.value)}
                        className="w-full rounded-full border border-black/15 bg-[#f8f9fa] pl-9 pr-4 py-2.5 text-xs font-semibold text-black transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 cursor-pointer disabled:opacity-60"
                      >
                        {!(DEMO_GOAL_OPTIONS as readonly string[]).includes(goal) && (
                          <option value={goal}>{goal}</option>
                        )}
                        {DEMO_GOAL_OPTIONS.filter((g) => g !== "Custom").map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                      <Globe2 className="h-3.5 w-3.5 text-black/40" />
                      <span>Language</span>
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 h-[38px]">
                      {DEMO_LANGUAGE_OPTIONS.map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          disabled={isCalling}
                          onClick={() => setLanguage(lang)}
                          className={`rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            language === lang
                              ? "bg-black text-white border-black"
                              : "bg-[#f8f9fa] text-black/70 border-black/15 hover:bg-black/5"
                          }`}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-black/60 mb-1">
                    Key Services <span className="text-black/35 font-normal normal-case">(optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder={selectedPreset.defaultServices}
                    value={services}
                    maxLength={160}
                    disabled={isCalling}
                    onChange={(e) => setServices(e.target.value)}
                    className="w-full rounded-full border border-black/15 bg-[#f8f9fa] px-4 py-2.5 text-xs font-medium text-black placeholder:text-black/40 transition-all focus:border-black focus:outline-none focus:ring-2 focus:ring-black/5 disabled:opacity-60"
                  />
                </div>

                {callStatus === "error" && callError && (
                  <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                    <span>{callError}</span>
                  </div>
                )}

                {callStatus === "success" && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-1.5 text-xs text-emerald-900">
                    <div className="flex items-center gap-2 font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Personalized Live Call Dispatched!</span>
                    </div>
                    <p className="text-emerald-800/80">
                      Your phone will ring shortly from 080-3700-6328
                      {dispatchedSummary
                        ? ` for ${dispatchedSummary.business_name} (${dispatchedSummary.niche} • ${dispatchedSummary.language})`
                        : ""}
                      .
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isCalling || callStatus === "success"}
                  className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ff4b2f] hover:bg-[#e63e24] text-white text-xs font-bold tracking-wide uppercase shadow-sm transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isCalling ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Initiating Personalized Call...</span>
                    </>
                  ) : callStatus === "success" ? (
                    <span>Call Dispatched</span>
                  ) : (
                    <>
                      <PhoneCall className="h-4 w-4" />
                      <span>Call Me Now</span>
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-black/50">
                  <ShieldCheck className="h-3.5 w-3.5 text-black/40" />
                  <span>1 free 60-second demo per account &amp; mobile number.</span>
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Auth Gate Modal Dialog */}
      {showAuthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowAuthModal(false)}
        >
          <div
            className="relative w-full max-w-md rounded-[28px] border border-black/10 bg-white p-7 sm:p-8 shadow-2xl text-center space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              aria-label="Close authentication modal"
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-black hover:bg-black/10 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fff5f3] border border-[#ff4b2f]/20 text-[#ff4b2f]">
              <Lock className="h-6 w-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold tracking-tight text-black">
                Sign in to Receive Your Live AI Call
              </h3>
              <p className="text-xs sm:text-sm text-black/65 leading-relaxed">
                Create a free VoicePilot account to personalize the AI for your business niche and receive 1 free 60-second live demo call.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <Link
                href={`/login?redirectTo=${authReturnTarget}`}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-black hover:bg-neutral-800 text-white text-sm font-bold transition-colors"
              >
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/signup?redirectTo=${authReturnTarget}`}
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-black/15 bg-white hover:bg-black/5 text-black text-sm font-semibold transition-colors"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default LiveAgentDemoSection;
