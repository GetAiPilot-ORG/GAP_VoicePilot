import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

export function SolutionsHeader() {
  return (
    <header className="sticky top-2 z-40 mx-auto w-full max-w-[1380px] px-4 sm:px-8">
      <div className="flex h-16 items-center justify-between rounded-full border border-white/75 bg-white/85 px-4 sm:px-6 shadow-[0_10px_35px_rgba(0,0,0,0.06)] backdrop-blur-2xl ring-1 ring-black/5">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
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
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-black/75"
        >
          <Link href="/product" className="transition-colors hover:text-black">
            Product
          </Link>
          <Link href="/solutions" className="font-semibold text-black">
            Solutions
          </Link>
          <Link href="/pricing" className="transition-colors hover:text-black">
            Pricing
          </Link>
          <Link href="/demo" className="transition-colors hover:text-black">
            Live Demo
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold text-black/80 transition-colors hover:bg-black/5 hover:text-black"
          >
            Sign in
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-black px-4 py-2 text-xs font-semibold text-white transition-transform hover:scale-[1.02] hover:bg-black/90"
          >
            <span>Try Demo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SolutionsFooter() {
  return (
    <footer className="border-t border-black/10 bg-white">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="GAP VoicePilot Logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight text-black flex items-center gap-1">
                <span>GAP</span>
                <span className="font-array font-bold text-[#ff4b2f]">VoicePilot</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-black/65 leading-relaxed">
              Realtime AI phone agents built for Hindi, English, and Hinglish business calls—inbound answering, lead qualification, appointment booking, and outbound campaigns.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs font-medium text-black/75">
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-black/45">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link href="/" className="hover:text-black">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/product" className="hover:text-black">
                    Product Architecture
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-black">
                    Pricing Plans (INR)
                  </Link>
                </li>
                <li>
                  <Link href="/demo" className="hover:text-black">
                    Book a Demo
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-1 sm:col-span-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-black/45">
                Industry Solutions
              </h3>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
                <li>
                  <Link href="/solutions" className="hover:text-black">
                    All Industry Solutions
                  </Link>
                </li>
                <li>
                  <Link href="/solutions/hindi-hinglish-ai-calling-agent" className="hover:text-black">
                    Hindi &amp; Hinglish AI Calling Agent
                  </Link>
                </li>
                <li>
                  <Link href="/solutions/ai-voice-agent-for-dental-clinics" className="hover:text-black">
                    AI Voice Agent for Dental Clinics
                  </Link>
                </li>
                <li>
                  <Link href="/solutions/ai-calling-agent-for-real-estate" className="hover:text-black">
                    AI Calling Agent for Real Estate
                  </Link>
                </li>
                <li>
                  <Link href="/solutions/ai-voice-agent-for-healthcare" className="hover:text-black">
                    AI Voice Agent for Healthcare
                  </Link>
                </li>
                <li>
                  <Link href="/solutions/ai-voice-agent-for-car-dealerships" className="hover:text-black">
                    AI Voice Agent for Car Dealerships
                  </Link>
                </li>
                <li>
                  <Link href="/solutions/ai-calling-agent-for-coaching-edtech" className="hover:text-black">
                    AI Calling Agent for Coaching &amp; EdTech
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs uppercase tracking-wider text-black/50">
          <span>© {new Date().getFullYear()} GAP VOICEPILOT • BUILT IN INDIA</span>
          <span>HINDI • ENGLISH • HINGLISH REALTIME VOICE AI</span>
        </div>
      </div>
    </footer>
  );
}
