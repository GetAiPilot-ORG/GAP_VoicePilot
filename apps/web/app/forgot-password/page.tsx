import { Suspense } from "react";
import type { Metadata } from "next";
import AuthSectionOne from "@/components/ui/auth-section-1";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your GAP VoicePilot account password securely.",
  robots: NOINDEX_ROBOTS,
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const resolvedParams = await searchParams;
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AuthSectionOne mode="forgot-password" error={resolvedParams?.error} />
    </Suspense>
  );
}
