import { StaffTriageSummary, TriageAnswers, TriageUrgencyLevel } from "./triage.models";

export type PatientMatchScenario = "matched" | "multiple" | "not-found";
export type AppointmentScenario = "found" | "missing";
export type WriteScenario = "success" | "failure";

export interface DentallyScenarioConfig {
  patientMatch: PatientMatchScenario;
  appointment: AppointmentScenario;
  write: WriteScenario;
}

export interface DentallySimulationRequest {
  answers: Partial<TriageAnswers>;
  urgency: TriageUrgencyLevel;
  summary: StaffTriageSummary;
}

export interface DentallySimulationResult {
  patientMatchStatus: "matched" | "multiple" | "not-found";
  appointmentStatus: "found" | "missing" | "not-attempted";
  writeStatus: "success" | "failure" | "skipped";
  message: string;
  submissionReference: string;
  submittedAt: string;
}
