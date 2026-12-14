import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Authorize Application",
  robots: NOINDEX_ROBOTS,
};

export default function OAuthAuthorizeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
