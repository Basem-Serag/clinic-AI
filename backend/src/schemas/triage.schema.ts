import { z } from "zod";

const answersSchema = z.object({
  mainConcern: z.enum(["emergency-appointment", "tooth-pain", "swelling", "broken-tooth", "lost-filling-crown", "bleeding", "dental-trauma", "general-question"]),
  painScore: z.coerce.number().min(0).max(10),
  swelling: z.enum(["none", "mild", "severe"]),
  bleeding: z.enum(["none", "mild", "ongoing", "uncontrolled"]),
  trauma: z.enum(["none", "minor", "serious"]),
  feverOrUnwell: z.boolean(),
  difficultyBreathingOrSwallowing: z.boolean(),
  knockedOutTooth: z.boolean(),
  brokenTooth: z.boolean(),
  lostFillingOrCrown: z.boolean(),
  symptomsDuration: z.enum(["today", "1-2-days", "3-7-days", "over-week"]),
  name: z.string().min(1),
  dateOfBirth: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email(),
  preferredCallbackTime: z.enum(["asap", "morning", "afternoon", "evening"]),
  consent: z.boolean(),
});

const mockScenarioSchema = z.enum([
  "patient-match-found",
  "multiple-matches",
  "no-match",
  "appointment-found",
  "appointment-missing",
  "write-success",
  "write-failure",
]);

export const triageSubmitSchema = z.object({
  sessionId: z.string().min(1).optional(),
  mockScenario: mockScenarioSchema.optional(),
  answers: answersSchema.partial().refine((answers) => answers.consent === true, {
    message: "Consent is required before submitting triage to staff review.",
    path: ["consent"],
  }),
});

export { answersSchema };
