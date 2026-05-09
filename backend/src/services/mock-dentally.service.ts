import { MOCK_DENTALLY_SCENARIO } from "../data/mock-patients.data";
import { DentallyScenarioConfig, DentallySimulationRequest, DentallySimulationResult } from "../models/dentally.models";

type DevMockScenario =
  | "patient-match-found"
  | "multiple-matches"
  | "no-match"
  | "appointment-found"
  | "appointment-missing"
  | "write-success"
  | "write-failure";

export class MockDentallyService {
  simulateSubmission(
    request: DentallySimulationRequest,
    scenario = this.resolveScenario(request),
  ): DentallySimulationResult {
    const patientBlocked = scenario.patientMatch !== "matched";
    const writeSkipped = patientBlocked;
    const appointmentStatus = patientBlocked ? "not-attempted" : scenario.appointment;
    const writeStatus = writeSkipped ? "skipped" : scenario.write;

    return {
      patientMatchStatus: scenario.patientMatch,
      appointmentStatus,
      writeStatus,
      message: this.buildMessage(scenario, request),
      submissionReference: `tri_${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };
  }

  scenarioFromDevSwitch(scenario: DevMockScenario | undefined): DentallyScenarioConfig | undefined {
    switch (scenario) {
      case "multiple-matches":
        return { ...MOCK_DENTALLY_SCENARIO, patientMatch: "multiple" };
      case "no-match":
        return { ...MOCK_DENTALLY_SCENARIO, patientMatch: "not-found" };
      case "appointment-missing":
        return { ...MOCK_DENTALLY_SCENARIO, appointment: "missing" };
      case "write-failure":
        return { ...MOCK_DENTALLY_SCENARIO, write: "failure" };
      case "patient-match-found":
      case "appointment-found":
      case "write-success":
        return MOCK_DENTALLY_SCENARIO;
      default:
        return undefined;
    }
  }

  private resolveScenario(request: DentallySimulationRequest): DentallyScenarioConfig {
    const marker = `${request.answers.name ?? ""} ${request.answers.email ?? ""}`.toLowerCase();

    if (marker.includes("multi")) return { ...MOCK_DENTALLY_SCENARIO, patientMatch: "multiple" };
    if (marker.includes("nomatch")) return { ...MOCK_DENTALLY_SCENARIO, patientMatch: "not-found" };
    if (marker.includes("apptmiss")) return { ...MOCK_DENTALLY_SCENARIO, appointment: "missing" };
    if (marker.includes("writefail")) return { ...MOCK_DENTALLY_SCENARIO, write: "failure" };

    return MOCK_DENTALLY_SCENARIO;
  }

  private buildMessage(scenario: DentallyScenarioConfig, request: DentallySimulationRequest): string {
    const name = request.answers.name || "unknown patient";
    if (scenario.patientMatch === "multiple") return `Multiple patient matches found for ${name}. Staff identity check required.`;
    if (scenario.patientMatch === "not-found") return `No patient match found for ${name}. Staff must create or match a record manually.`;
    if (scenario.appointment === "missing") return "Patient matched, but no suitable appointment placeholder was found.";
    if (scenario.write === "failure") return "Patient matched, but the simulated Dentally write failed.";
    return "Patient matched, appointment placeholder found, and staff triage summary written to simulated Dentally.";
  }
}
