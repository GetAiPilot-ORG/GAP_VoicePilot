import { Suspense } from "react";
import type { Metadata } from "next";
import AuthSectionOne from "@/components/ui/auth-section-1";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Set New Password",
  description: "Set a new password for your GAP VoicePilot account.",
  robots: NOINDEX_ROBOTS,
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const resolvedParams = await searchParams;
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AuthSectionOne mode="reset-password" error={resolvedParams?.error} />
    </Suspense>
  );
}
