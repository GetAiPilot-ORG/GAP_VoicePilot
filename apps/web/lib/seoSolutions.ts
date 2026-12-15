import { getCanonicalSiteUrl, SITE_NAME } from "./seo";

export interface SolutionWorkflowStep {
  step: string;
  title: string;
  description: string;
}

export interface SolutionDialogueTurn {
  speaker: "AI Agent" | "Caller";
  text: string;
}

export interface SolutionFaqItem {
  question: string;
  answer: string;
}

export interface SeoSolutionPage {
  slug: string;
  badge: string;
  shortTitle: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  keywords: string[];
  heroHeadline: string;
  heroSubheadline: string;
  accentBg: string;
  languages: string[];
  highlights: { label: string; value: string }[];
  painPoints: { title: string; detail: string }[];
  useCases: { title: string; detail: string }[];
  workflow: SolutionWorkflowStep[];
  sampleCall: {
    scenario: string;
    languageLabel: string;
    turns: SolutionDialogueTurn[];
  };
  faqs: SolutionFaqItem[];
  relatedSlugs: string[];
}

export const SEO_SOLUTIONS: SeoSolutionPage[] = [
  {
    slug: "hindi-hinglish-ai-calling-agent",
    badge: "MULTILINGUAL INDIA",
    shortTitle: "Hindi & Hinglish AI Calling Agent",
    title: "Hindi & Hinglish AI Calling Agent for Indian Businesses",
    metaTitle: "Hindi & Hinglish AI Calling Agent for India",
    metaDescription:
      "Deploy realtime Hindi, English, and Hinglish AI phone agents with natural Indian accents for inbound support, sales qualification, and automated outbound follow-ups.",
    primaryKeyword: "Hindi Hinglish AI calling agent",
    keywords: [
      "Hindi AI calling agent",
      "Hinglish AI voice agent",
      "AI phone agent India",
      "Hindi voice bot for business",
      "multilingual AI telecaller India",
      "Indian accent AI calling software",
    ],
    heroHeadline: "Natural Hindi, English & Hinglish AI phone agents built for Indian callers",
    heroSubheadline:
      "Indian customers switch between Hindi and English mid-sentence. GAP VoicePilot handles natural code-switching in realtime with low latency, Indian phone numbers, and instant live human transfer.",
    accentBg: "bg-block-lime",
    languages: ["Hindi", "Hinglish", "English (Indian Accent)"],
    highlights: [
      { label: "Voice Response Latency", value: "Sub-240ms" },
      { label: "Code-Switching", value: "Hindi + English" },
      { label: "Call Modes", value: "Inbound & Outbound" },
    ],
    painPoints: [
      {
        title: "Foreign AI voices sound robotic on Indian calls",
        detail:
          "Generic US/UK voice bots mispronounce Indian names, localities, rupees, and everyday Hindi-English phrases, causing prospects to hang up within seconds.",
      },
      {
        title: "Callers rarely stick to pure Hindi or pure English",
        detail:
          "Real Indian business conversations mix both languages naturally—like asking 'Kal shaam 5 baje ka slot available hai kya?'—which breaks rigid IVR menus.",
      },
      {
        title: "Scaling telecalling teams across shifts is expensive",
        detail:
          "Hiring, training, and retaining multilingual voice agents for evening, weekend, and peak campaign spikes leads to missed callbacks and inconsistent pitch quality.",
      },
    ],
    useCases: [
      {
        title: "Instant Lead Callback in Under 30 Seconds",
        detail:
          "Call every Facebook, Google Ads, or website form lead immediately in their preferred language before they lose interest or call a competitor.",
      },
      {
        title: "24/7 Inbound Receptionist & Call Routing",
        detail:
          "Answer incoming customer inquiries in Hindi, Hinglish, or English after hours, capture structured intent, and transfer hot calls live to your human team.",
      },
      {
        title: "Payment, Renewal & Appointment Follow-Ups",
        detail:
          "Run polite outbound reminder campaigns at scale with automatic call recordings, full transcripts, and structured CRM summaries.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Connect Your Indian Business Number",
        description:
          "Assign a dedicated Indian calling number inside GAP VoicePilot for inbound answering, outbound campaigns, or both.",
      },
      {
        step: "02",
        title: "Configure Language, Tone & Knowledge",
        description:
          "Define your business script, FAQs, Hinglish/Hindi voice profile, and fallback escalation rules without writing telephony boilerplate.",
      },
      {
        step: "03",
        title: "Auto-Sync Transcripts & Hot Transfers",
        description:
          "Every completed call logs transcripts, outcomes, and customer intent directly into your dashboard or connected CRM via webhooks and Zapier.",
      },
    ],
    sampleCall: {
      scenario: "Outbound inquiry follow-up for a B2C Indian business",
      languageLabel: "Natural Hinglish",
      turns: [
        {
          speaker: "AI Agent",
          text: "Namaste Amit ji, main GAP VoicePilot demo desk se bol rahi hoon. Aapne abhi website par callback request ki thi—kya abhi 1 minute baat kar sakte hain?",
        },
        {
          speaker: "Caller",
          text: "Haan ji, mujhe jaanna tha ki ye pure Hindi aur Hinglish dono mein customers se baat kar leta hai?",
        },
        {
          speaker: "AI Agent",
          text: "Bilkul! Agar customer Hindi mein bole to agent Hindi mein reply karta hai, aur English ya Hinglish mein seamlessly switch kar leta hai. Kya main aapke business use-case ke liye ek quick slot book kar doon?",
        },
      ],
    },
    faqs: [
      {
        question: "Can GAP VoicePilot switch between Hindi and English in the same phone call?",
        answer:
          "Yes. GAP VoicePilot is built for natural Indian code-switching, allowing callers to speak in Hindi, English, or mixed Hinglish without repeating themselves or pressing IVR keys.",
      },
      {
        question: "Does it work with Indian phone numbers for both inbound and outbound calls?",
        answer:
          "Yes. You can connect dedicated Indian business numbers to answer incoming calls 24/7 and run automated outbound lead-qualification or follow-up campaigns.",
      },
      {
        question: "What happens if a caller asks to speak with a human representative?",
        answer:
          "You can configure live call transfer rules so the AI agent hands off qualified or escalated callers directly to your sales or support team mid-call.",
      },
      {
        question: "How is GAP VoicePilot priced for Indian calling volumes?",
        answer:
          "GAP VoicePilot uses transparent monthly calling plans in INR with predictable per-minute rates and no hidden setup fees. You can review live plan rates on the Pricing page.",
      },
    ],
    relatedSlugs: [
      "ai-voice-agent-for-dental-clinics",
      "ai-calling-agent-for-real-estate",
      "ai-voice-agent-for-healthcare",
    ],
  },
  {
    slug: "ai-voice-agent-for-dental-clinics",
    badge: "DENTAL CLINICS",
    shortTitle: "AI Voice Agent for Dental Clinics",
    title: "AI Voice Agent & Receptionist for Dental Clinics",
    metaTitle: "AI Voice Agent for Dental Clinics — 24/7 Appointment Booking",
    metaDescription:
      "Automate dental clinic phone calls in Hindi, English, and Hinglish. Book checkups, root canal consultations, cleaning slots, and send appointment reminders 24/7.",
    primaryKeyword: "AI voice agent for dental clinics",
    keywords: [
      "AI voice agent for dental clinics",
      "dental clinic AI receptionist",
      "AI appointment booking for dentists India",
      "automated patient calling for dental clinics",
      "dental practice phone automation",
    ],
    heroHeadline: "Never miss a patient inquiry or dental appointment call again",
    heroSubheadline:
      "Front-desk teams get overwhelmed when chairs are full. GAP VoicePilot answers patient calls 24/7 in Hindi, English, and Hinglish—booking consultations, confirming root canal or cleaning slots, and reducing no-shows.",
    accentBg: "bg-[#f3ede2]",
    languages: ["English", "Hindi", "Hinglish"],
    highlights: [
      { label: "Front-Desk Coverage", value: "24/7 Answering" },
      { label: "Core Workflows", value: "Bookings & Reminders" },
      { label: "Languages", value: "Hindi, Hinglish, EN" },
    ],
    painPoints: [
      {
        title: "Missed phone calls during busy clinic hours mean lost patients",
        detail:
          "When your receptionist is checking in a walk-in patient or handling billing, new callers searching for an urgent toothache or cleaning appointment dial the next clinic on Google.",
      },
      {
        title: "High no-show rates on root canal & aligner consultations",
        detail:
          "Manual reminder calling eats up hours every afternoon, leaving empty dentist chair slots that cost your practice daily revenue.",
      },
      {
        title: "Repetitive pricing and timing inquiries all day",
        detail:
          "Staff answer the same questions about clinic hours, location, scaling fees, braces consultations, and parking dozens of times a day.",
      },
    ],
    useCases: [
      {
        title: "24/7 New Patient Appointment Scheduling",
        detail:
          "Capture patient name, dental concern (checkup, scaling, root canal, implants, orthodontics), and preferred time slot even after clinic hours.",
      },
      {
        title: "Automated Pre-Visit Confirmation & Rescheduling Calls",
        detail:
          "Call scheduled patients a day before their appointment in Hindi or English to confirm attendance or capture a new slot automatically.",
      },
      {
        title: "Recall Campaigns for 6-Month Dental Checkups",
        detail:
          "Re-engage past patients with friendly outbound checkup and cleaning reminders while logging outcomes directly into your dashboard.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Add Your Clinic Treatments & Timings",
        description:
          "Configure consultation hours, doctor availability windows, consultation fees, and clinic address once inside GAP VoicePilot.",
      },
      {
        step: "02",
        title: "Connect Your Clinic Phone Line",
        description:
          "Route unanswered front-desk calls, after-hours inquiries, or outbound reminder lists directly to your Dental AI Voice Agent.",
      },
      {
        step: "03",
        title: "Receive Structured Patient Bookings",
        description:
          "Every call produces a clear transcript, patient contact summary, treatment interest, and preferred slot for your front desk or clinic CRM.",
      },
    ],
    sampleCall: {
      scenario: "Inbound dental appointment inquiry during peak clinic hours",
      languageLabel: "Hinglish",
      turns: [
        {
          speaker: "AI Agent",
          text: "Hello! Welcome to SmileCare Dental Clinic. Main aapki kaise help kar sakti hoon—kya aap appointment book karna chahte hain?",
        },
        {
          speaker: "Caller",
          text: "Ji, mujhe teeth cleaning aur ek molar pain ke liye doctor ko dikhana hai. Kal evening mein koi slot hai?",
        },
        {
          speaker: "AI Agent",
          text: "Bilkul, kal evening mein 5:30 PM aur 6:45 PM available hai. Kya main 5:30 PM par aapka consultation reserve kar doon? Aapka good name bata dijiye.",
        },
      ],
    },
    faqs: [
      {
        question: "Can the dental AI voice agent handle both Hindi and English speaking patients?",
        answer:
          "Yes. Patients can speak naturally in English, Hindi, or Hinglish, and the AI receptionist responds politely in the same language.",
      },
      {
        question: "Does the AI agent give medical or dental diagnoses?",
        answer:
          "No. You control the exact script guardrails so the AI strictly answers clinic FAQs, captures symptoms for the dentist, books slots, and escalates urgent cases to clinic staff.",
      },
      {
        question: "Can it call patients to remind them about upcoming dental appointments?",
        answer:
          "Yes. Outbound campaigns let you automatically confirm next-day appointments, reduce no-shows, and rebook patients who need to reschedule.",
      },
      {
        question: "Can callers be transferred to our human receptionist for emergencies?",
        answer:
          "Yes. Live call transfer routes urgent dental emergencies or complex billing questions directly to your clinic staff phone number.",
      },
    ],
    relatedSlugs: [
      "ai-voice-agent-for-healthcare",
      "hindi-hinglish-ai-calling-agent",
      "ai-calling-agent-for-real-estate",
    ],
  },
  {
    slug: "ai-calling-agent-for-real-estate",
    badge: "REAL ESTATE",
    shortTitle: "AI Calling Agent for Real Estate",
    title: "AI Calling Agent for Real Estate Lead Qualification & Site Visits",
    metaTitle: "AI Calling Agent for Real Estate — Qualify Leads & Book Site Visits",
    metaDescription:
      "Qualify 2BHK, 3BHK, plot, and commercial real estate leads automatically in Hindi, English, and Hinglish. Instant callbacks, budget qualification, and site visit booking.",
    primaryKeyword: "AI calling agent for real estate",
    keywords: [
      "AI calling agent for real estate",
      "real estate AI telecaller India",
      "AI voice agent for property leads",
      "automated site visit booking AI",
      "real estate lead qualification voice bot",
    ],
    heroHeadline: "Qualify every property lead in 30 seconds and book more site visits",
    heroSubheadline:
      "Property buyers inquire on multiple portals at once. GAP VoicePilot calls every Meta, Google, and portal lead immediately in Hindi, English, or Hinglish—verifying budget, configuration, location, and weekend site-visit readiness.",
    accentBg: "bg-[#e7efe6]",
    languages: ["Hinglish", "Hindi", "English"],
    highlights: [
      { label: "Speed to Lead", value: "Instant Callback" },
      { label: "Qualification", value: "Budget, BHK, Timeline" },
      { label: "Hot Buyer Handoff", value: "Live Transfer" },
    ],
    painPoints: [
      {
        title: "Ad leads go cold when called hours later",
        detail:
          "If a buyer submits a Meta or portal inquiry at 9 PM or during a weekend rush and gets called the next afternoon, they have already spoken to three rival brokers.",
      },
      {
        title: "Sales reps waste 70% of their day dialing unqualified leads",
        detail:
          "Inside sales teams spend hours chasing switched-off numbers, mismatched budgets, and casual browsers instead of closing serious site-visit prospects.",
      },
      {
        title: "Inconsistent follow-ups on old property databases",
        detail:
          "Thousands of warm leads from previous launches sit untouched in spreadsheets because human teams do not have bandwidth to re-dial them systematically.",
      },
    ],
    useCases: [
      {
        title: "Automated Buyer Qualification (Budget, BHK & Possession)",
        detail:
          "Ask structured discovery questions about 2BHK/3BHK/commercial preferences, target budget range, preferred locality, and buying timeline on every call.",
      },
      {
        title: "Site Visit Scheduling & Weekend Reminders",
        detail:
          "Lock in Saturday/Sunday site visit times directly on the phone and follow up automatically the morning of the visit to boost show-up rates.",
      },
      {
        title: "Cold Database Reactivation & New Project Launches",
        detail:
          "Upload past inquiries to run high-throughput outbound calling campaigns for new tower launches, price revisions, or festive offers.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Connect Lead Sources or Upload CSV Lists",
        description:
          "Trigger instant AI calls from web forms and CRM webhooks via Zapier/API, or launch structured outbound campaigns from uploaded contact lists.",
      },
      {
        step: "02",
        title: "AI Qualifies Intent in Hindi, Hinglish, or English",
        description:
          "The agent introduces your project, answers floor-plan and amenity FAQs, confirms budget fit, and captures preferred site-visit slots.",
      },
      {
        step: "03",
        title: "Transfer Ready Buyers Live to Your Closers",
        description:
          "Hot buyers are transferred live to your relationship manager while every call recording, transcript, and qualification summary syncs to your dashboard.",
      },
    ],
    sampleCall: {
      scenario: "Instant callback after a 3BHK residential project ad inquiry",
      languageLabel: "Hinglish",
      turns: [
        {
          speaker: "AI Agent",
          text: "Hello Vikram ji, main Dream Homes Realty se baat kar rahi hoon. Aapne Sector 65 ke 3BHK project ke liye inquiry submit ki thi—kya aap self-use ke liye dekh rahe hain ya investment?",
        },
        {
          speaker: "Caller",
          text: "Self-use ke liye dekh raha hoon, budget around 1.4 Cr hai. Possession kab tak hai?",
        },
        {
          speaker: "AI Agent",
          text: "Great! 3BHK units 1.35 Cr se start hain aur possession December next year expected hai. Kya main is Saturday 11 AM ya Sunday 4 PM aapka guided site visit schedule kar doon?",
        },
      ],
    },
    faqs: [
      {
        question: "Can the real estate AI agent handle hundreds of outbound property leads together?",
        answer:
          "Yes. GAP VoicePilot supports automated outbound campaigns with concurrent calling, structured contact tracking, and full call transcripts for every prospect.",
      },
      {
        question: "Can it transfer serious homebuyers directly to my sales manager?",
        answer:
          "Yes. Once a caller meets your budget and timeline criteria or requests a sales advisor, GAP VoicePilot transfers the call live to your team.",
      },
      {
        question: "Does it understand Indian real estate terms like lakhs, crores, RERA, and 2BHK/3BHK?",
        answer:
          "Yes. Because it is tuned for Indian Hindi, English, and Hinglish speech, it naturally handles Indian currency units, local project names, and property terminology.",
      },
      {
        question: "Can qualified real estate leads be pushed to our CRM automatically?",
        answer:
          "Yes. Call outcomes, transcripts, and structured fields can sync to your CRM or Google Sheets using webhooks and Zapier integrations.",
      },
    ],
    relatedSlugs: [
      "hindi-hinglish-ai-calling-agent",
      "ai-voice-agent-for-car-dealerships",
      "ai-calling-agent-for-coaching-edtech",
    ],
  },
  {
    slug: "ai-voice-agent-for-healthcare",
    badge: "HEALTHCARE & CLINICS",
    shortTitle: "AI Voice Agent for Healthcare",
    title: "AI Voice Agent for Hospitals, Diagnostics & Healthcare Clinics",
    metaTitle: "AI Voice Agent for Healthcare Clinics & Diagnostics India",
    metaDescription:
      "Automate OPD appointment booking, lab report status inquiries, diagnostic test prep calls, and patient follow-ups in Hindi, English, and Hinglish.",
    primaryKeyword: "AI voice agent for healthcare",
    keywords: [
      "AI voice agent for healthcare India",
      "hospital AI phone receptionist",
      "OPD appointment booking AI voice bot",
      "diagnostic lab patient calling automation",
      "healthcare AI calling software",
    ],
    heroHeadline: "Automate OPD bookings, lab inquiries & patient follow-up calls 24/7",
    heroSubheadline:
      "Hospital and diagnostic phone lines peak every morning. GAP VoicePilot answers high call volumes without hold queues—booking OPD slots, sharing diagnostic prep instructions, and routing urgent patients directly to staff.",
    accentBg: "bg-[#eae8fb]",
    languages: ["Hindi", "English", "Hinglish"],
    highlights: [
      { label: "Hold Wait Time", value: "Zero Queue" },
      { label: "Use Cases", value: "OPD & Diagnostics" },
      { label: "Escalation", value: "Instant Staff Handoff" },
    ],
    painPoints: [
      {
        title: "Morning OPD phone queues frustrate patients",
        detail:
          "Between 8 AM and 11 AM, reception lines stay constantly busy with doctor timing inquiries, reschedules, and lab report checks.",
      },
      {
        title: "Missed home-collection and diagnostic test prep instructions",
        detail:
          "Patients arrive non-fasting for blood tests or miss home sample collection windows because manual reminder calls fall behind.",
      },
      {
        title: "Post-consultation follow-up calls rarely happen at scale",
        detail:
          "Busy nursing and desk staff rarely have time to follow up with outpatients for follow-up visits or preventive health package renewals.",
      },
    ],
    useCases: [
      {
        title: "OPD Consultation Booking & Doctor Schedule FAQs",
        detail:
          "Guide callers through department selection, doctor OPD timings, and appointment slot capture in clear Hindi, English, or Hinglish.",
      },
      {
        title: "Diagnostic Lab Home Collection & Fasting Reminders",
        detail:
          "Confirm home phlebotomist visit times and share clear pre-test preparation instructions automatically via outbound voice calls.",
      },
      {
        title: "Live Escalation for Urgent Patient Requests",
        detail:
          "Detect urgent keywords immediately and transfer callers live to your hospital helpdesk or triage desk without delay.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Configure Departments, Timings & Guardrails",
        description:
          "Load OPD hours, diagnostic packages, center locations, and strict non-diagnostic safety rules into your assistant prompt.",
      },
      {
        step: "02",
        title: "Handle Overflow or 24/7 Inbound Calls",
        description:
          "Answer parallel patient calls simultaneously so no caller hears a busy tone during morning peaks or late evenings.",
      },
      {
        step: "03",
        title: "Log Structured Summaries for Desk Teams",
        description:
          "Every call records patient details, requested specialty, preferred slot, and transcript for your front-office team.",
      },
    ],
    sampleCall: {
      scenario: "Inbound OPD booking and lab timing inquiry",
      languageLabel: "Hindi + English Mix",
      turns: [
        {
          speaker: "AI Agent",
          text: "Namaste! CityCare Diagnostics & Clinic mein aapka swagat hai. Kya aap OPD appointment ya lab test booking ke liye call kar rahe hain?",
        },
        {
          speaker: "Caller",
          text: "Mujhe full body checkup ke liye home sample collection book karna hai kal subah.",
        },
        {
          speaker: "AI Agent",
          text: "Zaroor! Kal subah 7:30 AM aur 8:30 AM ke home collection slots available hain. Is test ke liye 10 hours fasting zaroori hoti hai—kaun sa time book kar doon?",
        },
      ],
    },
    faqs: [
      {
        question: "Can GAP VoicePilot handle multiple patient phone calls at the same time?",
        answer:
          "Yes. Unlike a single phone desk that puts callers on hold, GAP VoicePilot answers concurrent calls in parallel so morning OPD peaks are handled smoothly.",
      },
      {
        question: "Will the healthcare AI voice agent give clinical advice?",
        answer:
          "No. You define strict prompt boundaries so the AI handles administrative tasks—appointments, timings, prep checklists, and routing—while escalating clinical questions to medical staff.",
      },
      {
        question: "Does it support senior patients who prefer speaking in Hindi?",
        answer:
          "Yes. The AI speaks slowly, politely, and clearly in natural Hindi, English, or Hinglish without forcing callers to press confusing IVR numbers.",
      },
      {
        question: "Can diagnostic labs use it for outbound home-collection confirmations?",
        answer:
          "Yes. Outbound campaigns can automatically confirm morning phlebotomist visits, fasting readiness, and address details.",
      },
    ],
    relatedSlugs: [
      "ai-voice-agent-for-dental-clinics",
      "hindi-hinglish-ai-calling-agent",
      "ai-calling-agent-for-coaching-edtech",
    ],
  },
  {
    slug: "ai-voice-agent-for-car-dealerships",
    badge: "AUTOMOBILE DEALERSHIPS",
    shortTitle: "AI Voice Agent for Car Dealerships",
    title: "AI Voice Agent for Car Dealerships — Test Drives & Service Bookings",
    metaTitle: "AI Voice Agent for Car Dealerships — Test Drives & Service Calls",
    metaDescription:
      "Automate car dealership phone calls in Hindi, English, and Hinglish. Qualify new car leads, book test drives, schedule periodic service slots, and run insurance renewal reminders.",
    primaryKeyword: "AI voice agent for car dealerships",
    keywords: [
      "AI voice agent for car dealerships",
      "automobile dealership AI calling agent",
      "test drive booking AI voice bot",
      "car service reminder calling automation India",
      "auto dealership phone automation",
    ],
    heroHeadline: "Book more test drives and service bay slots without expanding call desks",
    heroSubheadline:
      "From new car showroom inquiries to periodic service and insurance renewal follow-ups, GAP VoicePilot handles inbound and outbound dealership calls in fluent Hindi, English, and Hinglish.",
    accentBg: "bg-[#f8eae4]",
    languages: ["Hinglish", "English", "Hindi"],
    highlights: [
      { label: "Showroom Leads", value: "Test Drive Booking" },
      { label: "Service Desk", value: "Periodic Bay Slots" },
      { label: "Renewals", value: "Insurance & AMC Calls" },
    ],
    painPoints: [
      {
        title: "Showroom leads from OEM portals wait too long for a callback",
        detail:
          "Buyers comparing SUVs or EVs submit inquiries at multiple dealerships—the first dealership to confirm variant availability and book a test drive wins the sale.",
      },
      {
        title: "Service centers lose repeat revenue from missed periodic service reminders",
        detail:
          "Manual service reminder calling covers only a fraction of due vehicles each month, leaving service bays underutilized on weekdays.",
      },
      {
        title: "Busy service reception drops pickup-and-drop inquiries",
        detail:
          "Existing car owners calling to check service status or book pickup slots face long hold times during weekday mornings.",
      },
    ],
    useCases: [
      {
        title: "New Car Inquiry Qualification & Test Drive Scheduling",
        detail:
          "Confirm preferred model, fuel/EV variant, exchange vehicle interest, and home or showroom test drive timing on every lead.",
      },
      {
        title: "Automated Periodic Service & Pickup-Drop Booking",
        detail:
          "Run outbound service-due campaigns to fill weekday service bays and capture vehicle registration and pickup preferences.",
      },
      {
        title: "Insurance & Extended Warranty Renewal Follow-Ups",
        detail:
          "Contact customers ahead of policy expiry in Hindi or English and transfer interested owners live to your renewal advisor.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Configure Models, Offers & Service Slots",
        description:
          "Set up your dealership showroom info, test-drive models, service timings, and escalation numbers for sales vs. service desks.",
      },
      {
        step: "02",
        title: "Trigger Instant Lead Calls & Service Campaigns",
        description:
          "Call incoming OEM/ad leads automatically or upload monthly service-due vehicle lists for structured outbound calling.",
      },
      {
        step: "03",
        title: "Route Ready Buyers & Sync Outcomes",
        description:
          "Transfer high-intent buyers live to showroom advisors while logging transcripts and booked slots to your CRM or dealer management workflow.",
      },
    ],
    sampleCall: {
      scenario: "Outbound test-drive booking after a new SUV inquiry",
      languageLabel: "Hinglish",
      turns: [
        {
          speaker: "AI Agent",
          text: "Hello Arjun ji, main Prime Motors showroom se call kar rahi hoon. Aapne Creta SX automatic variant ke liye inquiry ki thi—kya aap is week test drive lena chahenge?",
        },
        {
          speaker: "Caller",
          text: "Haan, Sunday morning home test drive mil sakti hai kya? Aur purani car exchange bhi karni hai.",
        },
        {
          speaker: "AI Agent",
          text: "Bilkul! Sunday 10:30 AM par home test drive arrange ho sakti hai, aur humare evaluator aapki existing car ka on-spot valuation bhi kar denge. Kya main ye slot confirm kar doon?",
        },
      ],
    },
    faqs: [
      {
        question: "Can one dealership use separate AI agents for sales and service calls?",
        answer:
          "Yes. You can deploy dedicated assistants inside GAP VoicePilot—one configured for showroom test-drive sales and another for periodic service bookings and renewals.",
      },
      {
        question: "Can callers inquiring about financing or exchange offers be transferred to a human advisor?",
        answer:
          "Yes. Live call transfer seamlessly hands off finance, exchange valuation, or final on-road pricing negotiations to your showroom team.",
      },
      {
        question: "Does GAP VoicePilot support outbound service reminder campaigns?",
        answer:
          "Yes. You can upload due-service customer lists and run scheduled outbound reminder calls with full transcripts and booking summaries.",
      },
      {
        question: "Can the agent speak in local Hinglish as well as formal English?",
        answer:
          "Yes. Agents adapt naturally across English, Hindi, and Hinglish based on how the customer speaks.",
      },
    ],
    relatedSlugs: [
      "ai-calling-agent-for-real-estate",
      "hindi-hinglish-ai-calling-agent",
      "ai-calling-agent-for-coaching-edtech",
    ],
  },
  {
    slug: "ai-calling-agent-for-coaching-edtech",
    badge: "COACHING & EDTECH",
    shortTitle: "AI Calling Agent for Coaching & EdTech",
    title: "AI Calling Agent for Coaching Institutes & EdTech Admissions",
    metaTitle: "AI Calling Agent for Coaching Institutes & EdTech Admissions",
    metaDescription:
      "Qualify student admission inquiries, book counseling sessions and demo classes, answer batch timing and fee FAQs, and follow up on leads in Hindi, English, and Hinglish.",
    primaryKeyword: "AI calling agent for coaching and EdTech",
    keywords: [
      "AI calling agent for EdTech India",
      "coaching institute AI admissions counselor",
      "student lead qualification voice AI",
      "automated demo class booking AI",
      "EdTech telecalling automation",
    ],
    heroHeadline: "Convert student inquiries into booked counseling & demo classes faster",
    heroSubheadline:
      "During admission seasons, thousands of students and parents inquire at once. GAP VoicePilot calls every lead immediately in Hindi, English, or Hinglish—explaining batches, qualifying exam goals, and booking counselor slots.",
    accentBg: "bg-[#f3f0d8]",
    languages: ["Hinglish", "Hindi", "English"],
    highlights: [
      { label: "Admission Seasons", value: "Instant Scale" },
      { label: "Parent & Student Calls", value: "Hindi + English" },
      { label: "Conversion Goal", value: "Demo & Counseling" },
    ],
    painPoints: [
      {
        title: "Admission spikes overwhelm academic counselors",
        detail:
          "After board results, scholarship tests, or webinar campaigns, hundreds of leads arrive in a single hour—leaving counselors unable to call everyone while interest is high.",
      },
      {
        title: "Parents and students ask repetitive batch and fee questions",
        detail:
          "Senior counselors spend hours repeating course duration, online vs. offline batch timings, and syllabus basics instead of guiding high-intent enrollments.",
      },
      {
        title: "Low attendance on free demo classes and webinars",
        detail:
          "Without timely reminder phone calls, a huge share of registered students forget to join live demo classes and counseling calls.",
      },
    ],
    useCases: [
      {
        title: "Instant Student Lead Qualification & Course Matching",
        detail:
          "Capture student class/target exam (JEE, NEET, UPSC, IELTS, coding, MBA), preferred mode (online/offline), and batch start date automatically.",
      },
      {
        title: "Free Demo Class & Counselor Slot Booking",
        detail:
          "Book counseling calls directly into your team's schedule and transfer ready-to-enroll parents straight to senior admission counselors.",
      },
      {
        title: "Webinar, Scholarship Test & Demo Attendance Reminders",
        detail:
          "Run automated outbound reminder calls 2 hours before live sessions so more registered students actually attend.",
      },
    ],
    workflow: [
      {
        step: "01",
        title: "Upload Course Details, Batches & FAQs",
        description:
          "Configure course tracks, fee ranges, scholarship criteria, and counselor handoff rules inside GAP VoicePilot.",
      },
      {
        step: "02",
        title: "Call Every Student Inquiry Automatically",
        description:
          "Connect your ad forms or CSV lead lists so every student and parent receives a polite, informative call in Hindi, Hinglish, or English.",
      },
      {
        step: "03",
        title: "Hand Off High-Intent Admissions to Counselors",
        description:
          "Your counselors receive qualified leads with full call transcripts, target course, and booked counseling times.",
      },
    ],
    sampleCall: {
      scenario: "Outbound admission inquiry follow-up for an exam prep institute",
      languageLabel: "Hinglish",
      turns: [
        {
          speaker: "AI Agent",
          text: "Hello Priya! Main Apex Academy admissions desk se baat kar rahi hoon. Aapne NEET 2027 Foundation batch ke liye inquiry ki thi—kya aap online batch dekh rahi hain ya offline classroom?",
        },
        {
          speaker: "Caller",
          text: "Offline classroom dekh rahi hoon, weekend batch ka timing aur free demo class kab hogi?",
        },
        {
          speaker: "AI Agent",
          text: "Weekend classroom batch Saturday-Sunday 9 AM se 1 PM chalta hai, aur next free demo class is Saturday 10 AM par hai. Kya main aapki seat reserve kar doon?",
        },
      ],
    },
    faqs: [
      {
        question: "Can GAP VoicePilot talk comfortably with both students and Hindi-speaking parents?",
        answer:
          "Yes. The AI voice agent handles English, Hindi, and Hinglish naturally, making it easy for both students and parents to ask course and fee questions.",
      },
      {
        question: "Can it handle sudden admission lead spikes after webinars or result days?",
        answer:
          "Yes. Outbound campaigns scale cleanly so hundreds of registered leads can be contacted promptly without hiring temporary telecallers.",
      },
      {
        question: "Can interested parents be transferred live to a human academic counselor?",
        answer:
          "Yes. You can enable live call transfer for enrollment readiness, scholarship discounts, or fee installment discussions.",
      },
      {
        question: "Do we get transcripts and recordings of every admission call?",
        answer:
          "Yes. Every call is logged inside your GAP VoicePilot dashboard with full transcripts, recordings, and structured lead outcomes.",
      },
    ],
    relatedSlugs: [
      "hindi-hinglish-ai-calling-agent",
      "ai-calling-agent-for-real-estate",
      "ai-voice-agent-for-dental-clinics",
    ],
  },
];

export function getSolutionBySlug(slug: string): SeoSolutionPage | undefined {
  return SEO_SOLUTIONS.find((item) => item.slug === slug);
}

export function getAllSolutionSlugs(): string[] {
  return SEO_SOLUTIONS.map((item) => item.slug);
}

export function buildSolutionServiceSchema(
  solution: SeoSolutionPage,
  siteUrl = getCanonicalSiteUrl()
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: solution.title,
    serviceType: solution.shortTitle,
    description: solution.metaDescription,
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl,
    },
    areaServed: "IN",
    availableLanguage: solution.languages,
    url: `${siteUrl}/solutions/${solution.slug}`,
  };
}

export function buildSolutionFaqSchema(solution: SeoSolutionPage) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: solution.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
