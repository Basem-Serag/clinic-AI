import { DentallyScenarioConfig } from "../models/dentally.models";

export const MOCK_DENTALLY_SCENARIO: DentallyScenarioConfig = {
  patientMatch: "matched",
  appointment: "found",
  write: "success",
};

export const MOCK_PATIENTS = [
  {
    id: "patient-1001",
    name: "Alex Morgan",
    dateOfBirth: "1988-04-17",
    phone: "555-0123",
  },
] as const;
