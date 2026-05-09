import { SAFETY_NOTICE } from "../data/clinic-faq.data";
import { TriageAnswers, TriageUrgencyResult } from "../models/triage.models";

export class TriageScoringService {
  calculate(answers: Partial<TriageAnswers>): TriageUrgencyResult {
    const reasons: string[] = [];

    const redFlags =
      answers.difficultyBreathingOrSwallowing === true ||
      answers.bleeding === "uncontrolled" ||
      answers.swelling === "severe" ||
      answers.knockedOutTooth === true ||
      (answers.feverOrUnwell === true && answers.swelling !== undefined && answers.swelling !== "none");

    if (redFlags) {
      if (answers.difficultyBreathingOrSwallowing === true) reasons.push("Difficulty breathing or swallowing");
      if (answers.bleeding === "uncontrolled") reasons.push("Uncontrolled bleeding");
      if (answers.swelling === "severe") reasons.push("Facial or worsening swelling reported");
      if (answers.knockedOutTooth === true) reasons.push("Knocked-out tooth");
      if (answers.feverOrUnwell === true && answers.swelling !== "none") reasons.push("Fever/unwell with swelling");

      return {
        level: "RED",
        reasons,
        safeNextStep: "Contact the clinic immediately. If breathing/swallowing is difficult, bleeding is uncontrolled, swelling is severe, or symptoms are rapidly worsening, seek urgent care or emergency help now.",
        safetyNotice: SAFETY_NOTICE,
      };
    }

    const amberFlags =
      (answers.painScore ?? 0) >= 7 ||
      answers.swelling === "mild" ||
      answers.bleeding === "ongoing" ||
      answers.brokenTooth === true ||
      answers.trauma === "minor" ||
      answers.trauma === "serious" ||
      answers.lostFillingOrCrown === true;

    if (amberFlags) {
      if ((answers.painScore ?? 0) >= 7) reasons.push("Pain score 7-10");
      if (answers.swelling === "mild") reasons.push("Mild swelling present");
      if (answers.bleeding === "ongoing") reasons.push("Ongoing bleeding");
      if (answers.brokenTooth === true) reasons.push("Broken tooth reported");
      if (answers.trauma === "minor" || answers.trauma === "serious") reasons.push("Dental trauma reported");
      if (answers.lostFillingOrCrown === true) reasons.push("Lost filling/crown reported");

      return {
        level: "AMBER",
        reasons,
        safeNextStep: "Request a same-day or urgent callback review from clinic staff.",
        safetyNotice: SAFETY_NOTICE,
      };
    }

    return {
      level: "GREEN",
      reasons: ["No immediate red flags from this questionnaire"],
      safeNextStep: "Request routine clinic advice. Contact the clinic sooner if symptoms persist or worsen.",
      safetyNotice: SAFETY_NOTICE,
    };
  }
}
