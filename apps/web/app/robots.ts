import type { MetadataRoute } from "next";
import { getCanonicalSiteUrl } from "../lib/seo";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getCanonicalSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/product", "/pricing", "/solutions", "/demo"],
        disallow: [
          "/dashboard",
          "/api",
          "/login",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/oauth",
          "/voice-sso",
          "/ai-demo",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
