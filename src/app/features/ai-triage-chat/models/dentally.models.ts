import { StaffTriageSummary, TriageAnswers, TriageUrgencyLevel } from './triage.models';

export type DentallyScenario =
  | 'patient-match-found'
  | 'multiple-matches'
  | 'no-match'
  | 'appointment-found'
  | 'appointment-missing'
  | 'write-success'
  | 'write-failure';

export interface DentallySimulationRequest {
  answers: Partial<TriageAnswers>;
  urgency: TriageUrgencyLevel;
  summary: StaffTriageSummary;
}

export interface DentallySimulationResult {
  scenario: DentallyScenario;
  patientLookup: {
    status: 'found' | 'multiple' | 'not-found';
    message: string;
  };
  appointmentLookup: {
    status: 'found' | 'missing' | 'not-attempted';
    message: string;
  };
  writeResult: {
    status: 'success' | 'failure' | 'skipped';
    message: string;
  };
  submissionReference: string;
  submittedAt: string;
}
