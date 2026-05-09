import { StaffTriageSummary, TriageAnswers, TriageUrgencyResult } from "../models/triage.models";

export class TriageSummaryService {
  create(answers: Partial<TriageAnswers>, urgency: TriageUrgencyResult): StaffTriageSummary {
    const patientName = answers.name || "Unknown patient";
    const concern = this.formatValue(answers.mainConcern);
    const symptoms = [
      `pain ${answers.painScore ?? "not answered"}/10`,
      `swelling: ${this.formatValue(answers.swelling)}`,
      `bleeding: ${this.formatValue(answers.bleeding)}`,
      `trauma: ${this.formatValue(answers.trauma)}`,
      `duration: ${this.formatValue(answers.symptomsDuration)}`,
    ];

    return {
      headline: `${urgency.level} triage for ${patientName}`,
      narrative: [
        `${patientName} requested help for ${concern}.`,
        `Reported ${symptoms.join(", ")}.`,
        `Red/amber factors: ${urgency.reasons.join("; ")}.`,
        `Preferred callback: ${this.formatValue(answers.preferredCallbackTime)}.`,
        "This is not a diagnosis. A clinician must review urgent or unclear cases.",
      ].join(" "),
      recommendedAction: urgency.safeNextStep,
      clinicalReviewRequired: urgency.level !== "GREEN",
    };
  }

  toPlainText(summary: StaffTriageSummary): string {
    return `${summary.headline}. ${summary.narrative} Recommended action: ${summary.recommendedAction}`;
  }

  private formatValue(value: string | number | boolean | undefined): string {
    if (value === undefined || value === null || value === "") return "not answered";
    if (typeof value === "boolean") return value ? "yes" : "no";
    return String(value).replace(/-/g, " ");
  }
}
