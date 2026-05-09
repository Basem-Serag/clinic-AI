export const SAFETY_NOTICE = "This is not a diagnosis. A clinician must review urgent or unclear cases.";

export const SEVERE_SAFETY_MESSAGE =
  "This is not a diagnosis. Severe swelling, breathing/swallowing difficulty, uncontrolled bleeding, or serious trauma needs urgent care or emergency contact.";

export const FAQ_FALLBACK_MESSAGE =
  "I can only answer approved clinic FAQ topics in this chat. For anything else, please contact the reception team directly.";

export const CLINIC_FAQ = [
  {
    question: "Do you offer emergency appointments?",
    answer: "Yes. Emergency requests are triaged by staff and urgent cases are prioritised for same-day contact when clinically appropriate.",
    keywords: ["emergency", "urgent appointment", "same day", "appointment"],
  },
  {
    question: "Can I get same-day care?",
    answer: "Same-day care depends on triage urgency and clinical availability. The team will confirm next steps after review.",
    keywords: ["same day", "today", "slot", "availability"],
  },
  {
    question: "What should I do for swelling?",
    answer: "Use a cold compress and avoid pressure. Severe swelling, fever with swelling, or breathing/swallowing difficulty should be escalated urgently.",
    keywords: ["swelling", "swollen", "face swelling"],
  },
  {
    question: "What should I do if a tooth is knocked out?",
    answer: "Handle the tooth by the crown only, keep it moist in milk or saliva, and contact the clinic immediately.",
    keywords: ["knocked out", "avulsed", "tooth out"],
  },
  {
    question: "How can I contact the clinic?",
    answer: "Call 555-0123 or email reception@demodentalclinic.example during opening hours.",
    keywords: ["contact", "phone", "email", "call clinic"],
  },
] as const;
