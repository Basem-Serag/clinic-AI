export type TriageUrgencyLevel = "RED" | "AMBER" | "GREEN";

export type MainConcern =
  | "emergency-appointment"
  | "tooth-pain"
  | "swelling"
  | "broken-tooth"
  | "lost-filling-crown"
  | "bleeding"
  | "dental-trauma"
  | "general-question";

export type SwellingLevel = "none" | "mild" | "severe";
export type BleedingLevel = "none" | "mild" | "ongoing" | "uncontrolled";
export type TraumaLevel = "none" | "minor" | "serious";
export type SymptomsDuration = "today" | "1-2-days" | "3-7-days" | "over-week";
export type CallbackPreference = "asap" | "morning" | "afternoon" | "evening";

export interface TriageAnswers {
  mainConcern: MainConcern;
  painScore: number;
  swelling: SwellingLevel;
  bleeding: BleedingLevel;
  trauma: TraumaLevel;
  feverOrUnwell: boolean;
  difficultyBreathingOrSwallowing: boolean;
  knockedOutTooth: boolean;
  brokenTooth: boolean;
  lostFillingOrCrown: boolean;
  symptomsDuration: SymptomsDuration;
  name: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  preferredCallbackTime: CallbackPreference;
  consent: boolean;
}

export type TriageQuestionId = keyof TriageAnswers;

export interface TriageUrgencyResult {
  level: TriageUrgencyLevel;
  reasons: string[];
  safeNextStep: string;
  safetyNotice: string;
}

export interface StaffTriageSummary {
  headline: string;
  narrative: string;
  recommendedAction: string;
  clinicalReviewRequired: boolean;
}

export interface TriageSubmitRequest {
  sessionId?: string;
  answers: Partial<TriageAnswers>;
}

export interface TriageSubmitResponse {
  submissionId: string;
  urgency: TriageUrgencyLevel;
  urgencyResult: TriageUrgencyResult;
  summary: string;
  staffSummary: StaffTriageSummary;
  dentally: {
    patientMatchStatus: "matched" | "multiple" | "not-found";
    appointmentStatus: "found" | "missing" | "not-attempted";
    writeStatus: "success" | "failure" | "skipped";
  };
  manualReviewRequired: boolean;
}
