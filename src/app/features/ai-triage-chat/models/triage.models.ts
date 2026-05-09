export type TriageUrgencyLevel = 'RED' | 'AMBER' | 'GREEN';

export type MainConcern =
  | 'emergency-appointment'
  | 'tooth-pain'
  | 'swelling'
  | 'broken-tooth'
  | 'lost-filling-crown'
  | 'bleeding'
  | 'dental-trauma'
  | 'general-question';

export type SwellingLevel = 'none' | 'mild' | 'severe';
export type BleedingLevel = 'none' | 'mild' | 'ongoing' | 'uncontrolled';
export type TraumaLevel = 'none' | 'minor' | 'serious';
export type SymptomsDuration = 'today' | '1-2-days' | '3-7-days' | 'over-week';
export type CallbackPreference = 'asap' | 'morning' | 'afternoon' | 'evening';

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
export type TriageQuestionMode = 'options' | 'input';

export interface TriageQuestionOption {
  id: string;
  label: string;
  value: string | number | boolean;
}

export interface TriageQuestion {
  id: TriageQuestionId;
  prompt: string;
  mode: TriageQuestionMode;
  options?: ReadonlyArray<TriageQuestionOption>;
  placeholder?: string;
  inputType?: 'text' | 'email' | 'tel' | 'date' | 'number';
}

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
