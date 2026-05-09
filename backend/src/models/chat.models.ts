import { StaffTriageSummary, TriageAnswers, TriageQuestionId, TriageUrgencyResult } from "./triage.models";

export type ChatMessageKind = "default" | "disclaimer" | "warning" | "status" | "result";

export interface ChatOption {
  id: string;
  label: string;
  value: string | number | boolean;
}

export type ChatInputType = "text" | "email" | "tel" | "date" | "number";

export interface ChatInputConfig {
  questionId: string;
  label: string;
  placeholder?: string;
  inputType: ChatInputType;
}

export interface ChatMessageRequest {
  sessionId?: string;
  message?: string;
  selectedOptionId?: string;
  currentStep?: string | null;
  answers?: Partial<TriageAnswers>;
}

export interface ChatMessageResponse {
  sessionId: string;
  assistantMessage: string;
  messageKind: ChatMessageKind;
  options: ChatOption[];
  input?: ChatInputConfig | null;
  nextStep: string | null;
  answers: Partial<TriageAnswers>;
  isComplete: boolean;
  urgency?: TriageUrgencyResult;
  summary?: StaffTriageSummary;
}

export interface ChatFlowStep {
  id: TriageQuestionId;
  prompt: string;
  mode: "options" | "input";
  options?: ReadonlyArray<ChatOption>;
  placeholder?: string;
  inputType?: ChatInputType;
}
