import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBreadcrumbSchema,
  buildHomeFaqSchema,
  buildOrganizationSchema,
  buildPricingOffersSchema,
  buildSoftwareApplicationSchema,
  DEFAULT_SITE_URL,
  getCanonicalSiteUrl,
  NOINDEX_ROBOTS,
} from "../lib/seo";
import { mapRowsToPublishedPlansForSeo } from "../lib/seoPlans";
import {
  buildSolutionFaqSchema,
  buildSolutionServiceSchema,
  getAllSolutionSlugs,
  SEO_SOLUTIONS,
} from "../lib/seoSolutions";
import robots from "../app/robots";
import sitemap from "../app/sitemap";

test("SEO canonical site URL never leaks localhost into production canonicals", () => {
  const prevMain = process.env.NEXT_PUBLIC_MAIN_SITE_URL;
  const prevApp = process.env.NEXT_PUBLIC_APP_URL;
  try {
    process.env.NEXT_PUBLIC_MAIN_SITE_URL = "http://localhost:3002";
    process.env.NEXT_PUBLIC_APP_URL = "http://127.0.0.1:3002";
    assert.equal(getCanonicalSiteUrl(), DEFAULT_SITE_URL);

    process.env.NEXT_PUBLIC_MAIN_SITE_URL = "https://voice.getaipilot.online/";
    assert.equal(getCanonicalSiteUrl(), "https://voice.getaipilot.online");
  } finally {
    if (prevMain === undefined) delete process.env.NEXT_PUBLIC_MAIN_SITE_URL;
    else process.env.NEXT_PUBLIC_MAIN_SITE_URL = prevMain;
    if (prevApp === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = prevApp;
  }
});

test("robots.ts allows public marketing pages and disallows private routes and /ai-demo", () => {
  const res = robots();
  const rule = Array.isArray(res.rules) ? res.rules[0] : res.rules;
  const allow = Array.isArray(rule.allow) ? rule.allow : [rule.allow];
  const disallow = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];

  assert.ok(allow.includes("/"));
  assert.ok(allow.includes("/product"));
  assert.ok(allow.includes("/pricing"));
  assert.ok(allow.includes("/solutions"));
  assert.ok(allow.includes("/demo"));

  assert.ok(disallow.includes("/dashboard"));
  assert.ok(disallow.includes("/api"));
  assert.ok(disallow.includes("/login"));
  assert.ok(disallow.includes("/signup"));
  assert.ok(disallow.includes("/ai-demo"));
  assert.equal(res.sitemap, `${DEFAULT_SITE_URL}/sitemap.xml`);
});

test("sitemap.ts includes canonical public pages + all industry solution pages and excludes private routes", () => {
  const entries = sitemap();
  const urls = entries.map((e) => e.url);

  assert.deepEqual(urls, [
    `${DEFAULT_SITE_URL}/`,
    `${DEFAULT_SITE_URL}/product`,
    `${DEFAULT_SITE_URL}/pricing`,
    `${DEFAULT_SITE_URL}/solutions`,
    ...getAllSolutionSlugs().map((slug) => `${DEFAULT_SITE_URL}/solutions/${slug}`),
    `${DEFAULT_SITE_URL}/demo`,
  ]);
  assert.equal(urls.length, 11);
  assert.ok(!urls.some((u) => u.includes("/ai-demo")));
  assert.ok(!urls.some((u) => u.includes("/dashboard")));
  assert.ok(!urls.some((u) => u.includes("/login")));
});

test("Industry SEO solutions have unique slugs, valid Service + FAQPage schemas, and valid related links", () => {
  assert.equal(SEO_SOLUTIONS.length, 6);
  const slugs = new Set(getAllSolutionSlugs());
  assert.equal(slugs.size, SEO_SOLUTIONS.length);

  for (const solution of SEO_SOLUTIONS) {
    assert.ok(solution.metaTitle.length >= 25 && solution.metaTitle.length <= 70);
    assert.ok(solution.metaDescription.length >= 90 && solution.metaDescription.length <= 185);
    assert.ok(solution.faqs.length >= 4);

    const service = buildSolutionServiceSchema(solution, DEFAULT_SITE_URL);
    assert.equal(service["@type"], "Service");
    assert.equal(service.url, `${DEFAULT_SITE_URL}/solutions/${solution.slug}`);

    const faq = buildSolutionFaqSchema(solution);
    assert.equal(faq["@type"], "FAQPage");
    assert.equal(faq.mainEntity.length, solution.faqs.length);

    for (const rel of solution.relatedSlugs) {
      assert.ok(slugs.has(rel), `Missing related slug: ${rel}`);
      assert.notEqual(rel, solution.slug);
    }
  }
});

test("JSON-LD builders reflect live published plans and safely omit offers when unavailable", () => {
  const org = buildOrganizationSchema(DEFAULT_SITE_URL);
  assert.equal(org["@context"], "https://schema.org");
  assert.equal(org["@type"], "Organization");
  assert.equal(org.url, DEFAULT_SITE_URL);
  assert.equal(org.email, "support@getaipilot.com");
  assert.equal(org.parentOrganization.url, "https://getaipilot.in/");
  assert.deepEqual(org.sameAs, [
    "https://getaipilot.in/",
    "https://www.linkedin.com/company/getaipilot/",
    "https://www.youtube.com/@getaipilot",
    "https://www.instagram.com/getaipilot/",
  ]);
  assert.ok(org.sameAs.every((u) => !u.includes("?si=")));

  // Safe fallback: no fabricated prices when published plans are empty
  const appNoPlans = buildSoftwareApplicationSchema(DEFAULT_SITE_URL, []);
  assert.equal(appNoPlans["@type"], "SoftwareApplication");
  assert.equal((appNoPlans as any).offers, undefined);
  assert.equal(buildPricingOffersSchema(DEFAULT_SITE_URL, []), null);

  // Live published plan rows deduplicate and map accurately
  const publishedPlans = mapRowsToPublishedPlansForSeo([
    { id: "call_lite", name: "Call Start", price_monthly: 1499, included_credits: 100 },
    { id: "call_pro", name: "CALL PRO", price_monthly: 2999, included_credits: 500 },
    { id: "call_pro_dup", name: "call pro", price_monthly: 2999, included_credits: 500 },
    { id: "call_elite", name: "CALL ELITE", price_monthly: 7999, included_credits: 2000 },
    { id: "enterprise", name: "Enterprise", price_monthly: 0, included_credits: 0 },
  ]);
  assert.equal(publishedPlans.length, 3);

  const appWithPlans = buildSoftwareApplicationSchema(DEFAULT_SITE_URL, publishedPlans);
  assert.equal((appWithPlans as any).offers.priceCurrency, "INR");
  assert.equal((appWithPlans as any).offers.lowPrice, "1499");
  assert.equal((appWithPlans as any).offers.highPrice, "7999");
  assert.equal((appWithPlans as any).offers.offerCount, "3");

  const offers = buildPricingOffersSchema(DEFAULT_SITE_URL, publishedPlans);
  assert.ok(offers);
  assert.equal(offers["@type"], "Service");
  assert.equal(offers.hasOfferCatalog["@type"], "OfferCatalog");
  assert.deepEqual(
    offers.hasOfferCatalog.itemListElement.map((o) => ({ name: o.name, price: o.price })),
    [
      { name: "Call Start", price: "1499" },
      { name: "CALL PRO", price: "2999" },
      { name: "CALL ELITE", price: "7999" },
    ]
  );

  const faq = buildHomeFaqSchema();
  assert.equal(faq["@type"], "FAQPage");
  assert.equal(faq.mainEntity.length, 4);

  const crumb = buildBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Pricing", path: "/pricing" },
    ],
    DEFAULT_SITE_URL
  );
  assert.equal(crumb["@type"], "BreadcrumbList");
  assert.equal(crumb.itemListElement[1].position, 2);

  assert.equal((NOINDEX_ROBOTS as any).index, false);
  assert.equal((NOINDEX_ROBOTS as any).follow, false);
});
