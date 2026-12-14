import { Suspense } from "react";
import type { Metadata } from "next";
import AuthSectionOne from "@/components/ui/auth-section-1";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your GAP VoicePilot workspace.",
  robots: NOINDEX_ROBOTS,
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const resolvedParams = await searchParams;
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AuthSectionOne mode="login" error={resolvedParams?.error} />
    </Suspense>
  );
}
