import { Request, Response } from "express";
import { triageSubmitSchema } from "../schemas/triage.schema";
import { MockDentallyService } from "../services/mock-dentally.service";
import { TriageScoringService } from "../services/triage-scoring.service";
import { TriageSummaryService } from "../services/triage-summary.service";

const scoring = new TriageScoringService();
const summaries = new TriageSummaryService();
const dentally = new MockDentallyService();

export function submitTriage(req: Request, res: Response): void {
  const parsed = triageSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid triage submission", details: parsed.error.flatten() });
    return;
  }

  const urgencyResult = scoring.calculate(parsed.data.answers);
  const staffSummary = summaries.create(parsed.data.answers, urgencyResult);
  const dentallyResult = dentally.simulateSubmission({
    answers: parsed.data.answers,
    urgency: urgencyResult.level,
    summary: staffSummary,
  }, dentally.scenarioFromDevSwitch(parsed.data.mockScenario));

  res.json({
    submissionId: dentallyResult.submissionReference,
    urgency: urgencyResult.level,
    urgencyResult,
    summary: summaries.toPlainText(staffSummary),
    staffSummary,
    dentally: {
      patientMatchStatus: dentallyResult.patientMatchStatus,
      appointmentStatus: dentallyResult.appointmentStatus,
      writeStatus: dentallyResult.writeStatus,
    },
    manualReviewRequired:
      staffSummary.clinicalReviewRequired ||
      dentallyResult.patientMatchStatus !== "matched" ||
      dentallyResult.appointmentStatus !== "found" ||
      dentallyResult.writeStatus !== "success",
  });
}
