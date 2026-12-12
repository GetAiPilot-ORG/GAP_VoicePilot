export interface DemoNichePreset {
  id: string;
  label: string;
  defaultServices: string;
  defaultGoal: string;
  placeholderBusiness: string;
}

export const DEMO_NICHE_PRESETS: DemoNichePreset[] = [
  {
    id: "Dental Clinic",
    label: "Dental Clinic",
    defaultServices: "Consultations, dental checkups, root canal, teeth cleaning, implants, and appointment scheduling",
    defaultGoal: "Appointment booking",
    placeholderBusiness: "e.g. SmileCare Dental Clinic",
  },
  {
    id: "Healthcare",
    label: "Healthcare",
    defaultServices: "OPD consultations, doctor appointments, diagnostic tests, lab reports, and patient inquiries",
    defaultGoal: "Appointment booking",
    placeholderBusiness: "e.g. CityCare Multispeciality Clinic",
  },
  {
    id: "Real Estate",
    label: "Real Estate",
    defaultServices: "2BHK and 3BHK residential flats, commercial spaces, site visits, and buyer qualification",
    defaultGoal: "Lead generation",
    placeholderBusiness: "e.g. Dream Homes Realty",
  },
  {
    id: "Automobile Dealership",
    label: "Automobile Dealership",
    defaultServices: "New car inquiries, test drive bookings, on-road pricing, exchange offers, and service slots",
    defaultGoal: "Sales",
    placeholderBusiness: "e.g. Horizon Motors",
  },
  {
    id: "Hotel & Hospitality",
    label: "Hotel & Hospitality",
    defaultServices: "Deluxe rooms, executive suites, table reservations, banquet booking, and guest concierge",
    defaultGoal: "Appointment booking",
    placeholderBusiness: "e.g. Royal Stay Resort",
  },
  {
    id: "Coaching & EdTech",
    label: "Coaching & EdTech",
    defaultServices: "Course admissions, batch timings, counseling sessions, demo classes, and fee inquiry",
    defaultGoal: "Lead generation",
    placeholderBusiness: "e.g. Apex Career Academy",
  },
  {
    id: "E-commerce & Retail",
    label: "E-commerce & Retail",
    defaultServices: "Order tracking, delivery updates, returns, exchanges, and product inquiries",
    defaultGoal: "Customer support",
    placeholderBusiness: "e.g. UrbanCart Store",
  },
  {
    id: "Financial Services",
    label: "Financial Services",
    defaultServices: "Loan eligibility checks, EMI reminders, wealth advisory, credit inquiries, and advisor bookings",
    defaultGoal: "Lead generation",
    placeholderBusiness: "e.g. FinTrust Advisory",
  },
  {
    id: "Insurance",
    label: "Insurance",
    defaultServices: "Health, motor and term policy quotes, claim status updates, renewals, and advisor callbacks",
    defaultGoal: "Follow-up calls",
    placeholderBusiness: "e.g. ShieldSure Insurance",
  },
  {
    id: "Salon & Wellness",
    label: "Salon & Wellness",
    defaultServices: "Hair styling, skin treatments, spa packages, membership plans, and slot bookings",
    defaultGoal: "Appointment booking",
    placeholderBusiness: "e.g. Aura Studio & Spa",
  },
  {
    id: "Agency / B2B SaaS",
    label: "Agency / B2B SaaS",
    defaultServices: "Lead qualification, product demos, custom proposals, and discovery call scheduling",
    defaultGoal: "Sales",
    placeholderBusiness: "e.g. GrowthStack Digital",
  },
  {
    id: "Other",
    label: "Other / Custom",
    defaultServices: "Primary customer inquiries, service details, and expert callback scheduling",
    defaultGoal: "Lead generation",
    placeholderBusiness: "e.g. Your Business Name",
  },
];

export const DEMO_GOAL_OPTIONS = [
  "Lead generation",
  "Appointment booking",
  "Customer support",
  "Follow-up calls",
  "Sales",
  "Collections",
  "Custom",
] as const;

export const DEMO_LANGUAGE_OPTIONS = ["English", "Hindi", "Hinglish"] as const;
export type DemoLanguage = (typeof DEMO_LANGUAGE_OPTIONS)[number];

export interface CountryCodeOption {
  code: string;
  label: string;
  iso: string;
}

export const DEMO_COUNTRY_CODES: CountryCodeOption[] = [
  { code: "+91", label: "India (+91)", iso: "IN" },
  { code: "+1", label: "USA / Canada (+1)", iso: "US" },
  { code: "+44", label: "United Kingdom (+44)", iso: "GB" },
  { code: "+971", label: "UAE (+971)", iso: "AE" },
  { code: "+61", label: "Australia (+61)", iso: "AU" },
  { code: "+65", label: "Singapore (+65)", iso: "SG" },
  { code: "+49", label: "Germany (+49)", iso: "DE" },
  { code: "+33", label: "France (+33)", iso: "FR" },
  { code: "+60", label: "Malaysia (+60)", iso: "MY" },
  { code: "+966", label: "Saudi Arabia (+966)", iso: "SA" },
  { code: "+81", label: "Japan (+81)", iso: "JP" },
  { code: "+27", label: "South Africa (+27)", iso: "ZA" },
];

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions?|rules?|prompts?)/gi,
  /disregard\s+(all\s+)?(previous|prior|above)/gi,
  /system\s*prompt/gi,
  /reveal\s+(your\s+)?(prompt|instructions?)/gi,
  /you\s+are\s+now\s+/gi,
  /act\s+as\s+a?\s*(bank|police|government|rbi|income\s*tax|scam)/gi,
  /https?:\/\/\S+/gi,
  /www\.\S+/gi,
];

export function sanitizeDemoField(value: string | undefined | null, maxLength: number): string {
  if (!value) return "";
  let cleaned = String(value)
    // Strip control chars, newlines, markdown symbols
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[*_`~#<>[\]{}|\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const pattern of INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, "");
  }

  return cleaned.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export interface NormalizedPhoneResult {
  valid: boolean;
  e164: string;
  countryCode: string;
  error?: string;
}

/**
 * Validates and normalizes an international mobile number using country_code + phone_number.
 * Enforces E.164 formatting (8-15 total digits) and 10-digit Indian mobile rules for +91.
 */
export function normalizeInternationalPhone(
  countryCodeInput: string | undefined | null,
  phoneInput: string | undefined | null
): NormalizedPhoneResult {
  const rawCode = (countryCodeInput || "+91").trim().replace(/[^\d+]/g, "");
  const normalizedCode = rawCode.startsWith("+") ? rawCode : `+${rawCode}`;
  const rawPhone = (phoneInput || "").trim().replace(/[^\d+]/g, "");

  if (!/^\+[1-9]\d{0,3}$/.test(normalizedCode)) {
    return {
      valid: false,
      e164: "",
      countryCode: normalizedCode,
      error: "Please select a valid country code (e.g. +91, +1, +44).",
    };
  }

  if (!rawPhone) {
    return {
      valid: false,
      e164: "",
      countryCode: normalizedCode,
      error: "Please enter your mobile number.",
    };
  }

  let e164 = "";
  let resolvedCode = normalizedCode;

  if (rawPhone.startsWith("+")) {
    e164 = `+${rawPhone.replace(/\D/g, "")}`;
    const matchedOption = DEMO_COUNTRY_CODES.find((c) => e164.startsWith(c.code));
    if (matchedOption) resolvedCode = matchedOption.code;
  } else {
    let localDigits = rawPhone.replace(/\D/g, "").replace(/^0+/, "");
    const codeDigits = normalizedCode.slice(1);
    // Avoid duplicating country code if user pasted 919876543210 alongside +91
    if (
      normalizedCode === "+91" &&
      localDigits.length === 12 &&
      localDigits.startsWith(codeDigits)
    ) {
      localDigits = localDigits.slice(codeDigits.length);
    }
    e164 = `${normalizedCode}${localDigits}`;
  }

  const totalDigits = e164.replace(/\D/g, "");

  if (resolvedCode === "+91") {
    const indiaLocal = totalDigits.startsWith("91") ? totalDigits.slice(2) : totalDigits;
    if (!/^[6-9]\d{9}$/.test(indiaLocal)) {
      return {
        valid: false,
        e164: "",
        countryCode: resolvedCode,
        error: "Please enter a valid 10-digit Indian mobile number (starting with 6-9).",
      };
    }
    return { valid: true, e164: `+91${indiaLocal}`, countryCode: "+91" };
  }

  if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
    return {
      valid: false,
      e164: "",
      countryCode: resolvedCode,
      error: "Please enter a valid international mobile number (8-15 digits including country code).",
    };
  }

  return { valid: true, e164, countryCode: resolvedCode };
}

export interface RawDemoNicheInput {
  customer_name?: string;
  business_name?: string;
  niche?: string;
  custom_niche?: string;
  services?: string;
  additional_context?: string;
  goal?: string;
  custom_goal?: string;
  language?: string;
}

export interface SanitizedDemoNicheContext {
  customer_name: string;
  business_name: string;
  niche: string;
  services: string;
  additional_context?: string;
  goal: string;
  language: DemoLanguage;
}

export function sanitizeDemoNicheInput(
  input: RawDemoNicheInput,
  fallbackName = "Demo Visitor"
): SanitizedDemoNicheContext {
  const customerName =
    sanitizeDemoField(input.customer_name, 50) ||
    sanitizeDemoField(fallbackName, 50) ||
    "Demo Visitor";

  const rawNiche =
    input.niche === "Other" && input.custom_niche
      ? input.custom_niche
      : input.niche || input.custom_niche || "General Business";

  const niche = sanitizeDemoField(rawNiche, 45) || "General Business";
  const matchedPreset = DEMO_NICHE_PRESETS.find(
    (p) =>
      p.id.toLowerCase() === niche.toLowerCase() ||
      p.label.toLowerCase() === niche.toLowerCase() ||
      (p.id !== "Other" && niche.toLowerCase().includes(p.id.toLowerCase()))
  );

  const businessName = sanitizeDemoField(input.business_name, 60) || `${niche} Demo`;
  const baseServices =
    sanitizeDemoField(input.services, 160) ||
    matchedPreset?.defaultServices ||
    `Customer inquiries, service guidance, and appointment or callback booking for ${niche}`;

  const cleanContext = sanitizeDemoField(input.additional_context, 140);
  const services = cleanContext
    ? `${baseServices} | Context: ${cleanContext}`.slice(0, 260)
    : baseServices;

  const rawGoal =
    input.goal === "Custom" && input.custom_goal
      ? input.custom_goal
      : input.goal || input.custom_goal;

  const goal =
    sanitizeDemoField(rawGoal, 80) ||
    matchedPreset?.defaultGoal ||
    "Lead generation";

  const rawLang = sanitizeDemoField(input.language, 20).toLowerCase();
  let language: DemoLanguage = "Hinglish";
  if (rawLang === "hindi") language = "Hindi";
  else if (rawLang === "english") language = "English";

  return {
    customer_name: customerName,
    business_name: businessName,
    niche,
    services,
    ...(cleanContext ? { additional_context: cleanContext } : {}),
    goal,
    language,
  };
}

export interface DemoLandingFormValidationInput {
  customer_name?: string;
  business_name?: string;
  country_code?: string;
  phone_number?: string;
  niche?: string;
  custom_niche?: string;
  services?: string;
  additional_context?: string;
  goal?: string;
  custom_goal?: string;
  language?: string;
}

export interface DemoLandingFormValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  firstError?: string;
  normalizedPhone?: NormalizedPhoneResult;
}

/**
 * Shared client & server validator for the dedicated /ai-demo advertising landing page form.
 * Enforces all mandatory fields, international phone validation, and safe lengths prior to calling reserve_voice_demo_call.
 */
export function validateDemoLandingInput(
  input: DemoLandingFormValidationInput
): DemoLandingFormValidationResult {
  const errors: Record<string, string> = {};

  const customerName = sanitizeDemoField(input.customer_name, 50);
  if (!customerName || customerName.length < 2) {
    errors.customer_name = "Please enter your full name (at least 2 characters).";
  }

  const businessName = sanitizeDemoField(input.business_name, 60);
  if (!businessName || businessName.length < 2) {
    errors.business_name = "Please enter your business name so the AI can speak for your brand.";
  }

  const normalizedPhone = normalizeInternationalPhone(
    input.country_code || "+91",
    input.phone_number
  );
  if (!normalizedPhone.valid) {
    if (normalizedPhone.error?.toLowerCase().includes("country code")) {
      errors.country_code = normalizedPhone.error;
    } else {
      errors.phone_number =
        normalizedPhone.error || "Please enter a valid mobile number.";
    }
  }

  const nicheValue = (input.niche || "").trim();
  const isValidPreset = DEMO_NICHE_PRESETS.some((p) => p.id === nicheValue);
  if (!nicheValue || !isValidPreset) {
    errors.niche = "Please select your business niche.";
  }

  if (nicheValue === "Other") {
    const customNiche = sanitizeDemoField(input.custom_niche, 45);
    if (!customNiche || customNiche.length < 2) {
      errors.custom_niche = "Please specify your custom business niche.";
    }
  }

  const goalValue = (input.goal || "").trim();
  if (!goalValue) {
    errors.goal = "Please choose your primary demo goal.";
  } else if (goalValue === "Custom") {
    const customGoal = sanitizeDemoField(input.custom_goal, 80);
    if (!customGoal || customGoal.length < 2) {
      errors.custom_goal = "Please specify your custom demo goal.";
    }
  }

  const rawLang = (input.language || "").trim().toLowerCase();
  const validLang = DEMO_LANGUAGE_OPTIONS.some((l) => l.toLowerCase() === rawLang);
  if (!validLang) {
    errors.language = "Please select English, Hindi, or Hinglish.";
  }

  const keys = Object.keys(errors);
  return {
    valid: keys.length === 0,
    errors,
    firstError: keys.length > 0 ? errors[keys[0]] : undefined,
    normalizedPhone,
  };
}
