import { Suspense } from "react";
import type { Metadata } from "next";
import AuthSectionOne from "@/components/ui/auth-section-1";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your GAP VoicePilot workspace account.",
  robots: NOINDEX_ROBOTS,
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const resolvedParams = await searchParams;
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AuthSectionOne mode="signup" error={resolvedParams?.error} />
    </Suspense>
  );
}
