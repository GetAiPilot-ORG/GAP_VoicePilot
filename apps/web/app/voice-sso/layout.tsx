import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Single Sign-On",
  robots: NOINDEX_ROBOTS,
};

export default function VoiceSsoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
