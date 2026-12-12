import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AiDemoLandingClient } from "@/components/demo/AiDemoLandingClient";

export const metadata: Metadata = {
  title: "Experience Your Own AI Calling Agent | GAP VoicePilot",
  description:
    "Submit your business details and receive a free personalized 60-second live AI calling agent demo in English, Hindi, or Hinglish.",
  openGraph: {
    title: "Experience Your Own AI Calling Agent | GAP VoicePilot",
    description:
      "Receive a live AI phone call customized for your exact business, niche, and language.",
    type: "website",
  },
};

export default function AiDemoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f0] flex items-center justify-center text-sm font-semibold text-black/60">
          Loading GAP VoicePilot AI Demo...
        </div>
      }
    >
      <AiDemoLandingClient />
    </Suspense>
  );
}
