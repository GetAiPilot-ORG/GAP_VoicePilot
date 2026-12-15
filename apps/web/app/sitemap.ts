import type { MetadataRoute } from "next";
import { getCanonicalSiteUrl } from "../lib/seo";
import { SEO_SOLUTIONS } from "../lib/seoSolutions";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getCanonicalSiteUrl();
  const lastModified = new Date();

  const solutionEntries: MetadataRoute.Sitemap = SEO_SOLUTIONS.map((solution) => ({
    url: `${siteUrl}/solutions/${solution.slug}`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/product`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/pricing`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/solutions`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...solutionEntries,
    {
      url: `${siteUrl}/demo`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
