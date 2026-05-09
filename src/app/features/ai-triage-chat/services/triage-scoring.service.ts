import { Injectable } from '@angular/core';
import { SAFETY_NOTICE } from '../data/clinic-faq.data';
import { TriageAnswers, TriageUrgencyResult } from '../models/triage.models';

@Injectable({ providedIn: 'root' })
export class TriageScoringService {
  calculate(answers: Partial<TriageAnswers>): TriageUrgencyResult {
    const reasons: string[] = [];

    const redFlags =
      answers.swelling === 'severe' ||
      answers.difficultyBreathingOrSwallowing === true ||
      answers.bleeding === 'uncontrolled' ||
      answers.trauma === 'serious' ||
      answers.knockedOutTooth === true ||
      (answers.feverOrUnwell === true && answers.swelling !== undefined && answers.swelling !== 'none');

    if (redFlags) {
      if (answers.swelling === 'severe') reasons.push('Severe swelling reported');
      if (answers.difficultyBreathingOrSwallowing === true) reasons.push('Difficulty breathing or swallowing');
      if (answers.bleeding === 'uncontrolled') reasons.push('Uncontrolled bleeding');
      if (answers.trauma === 'serious') reasons.push('Serious dental trauma');
      if (answers.knockedOutTooth === true) reasons.push('Knocked-out tooth');
      if (answers.feverOrUnwell === true && answers.swelling !== 'none') reasons.push('Fever/unwell with swelling');

      return {
        level: 'RED',
        reasons,
        safeNextStep:
          'Contact the clinic immediately. If breathing or swallowing is difficult, bleeding is uncontrolled, swelling is severe, or trauma is serious, seek urgent care or emergency help now.',
        safetyNotice: SAFETY_NOTICE,
      };
    }

    const amberFlags =
      (answers.painScore ?? 0) >= 7 ||
      answers.swelling === 'mild' ||
      answers.bleeding === 'ongoing' ||
      answers.trauma === 'minor' ||
      answers.brokenTooth === true ||
      answers.lostFillingOrCrown === true;

    if (amberFlags) {
      if ((answers.painScore ?? 0) >= 7) reasons.push('Pain score 7-10');
      if (answers.swelling === 'mild') reasons.push('Mild swelling present');
      if (answers.bleeding === 'ongoing') reasons.push('Ongoing bleeding');
      if (answers.trauma === 'minor') reasons.push('Recent dental trauma');
      if (answers.brokenTooth === true) reasons.push('Broken tooth reported');
      if (answers.lostFillingOrCrown === true) reasons.push('Lost filling/crown reported');

      return {
        level: 'AMBER',
        reasons,
        safeNextStep: 'Request a same-day or urgent callback review from clinic staff.',
        safetyNotice: SAFETY_NOTICE,
      };
    }

    return {
      level: 'GREEN',
      reasons: ['No immediate red flags from this questionnaire'],
      safeNextStep: 'Request routine clinic advice. Contact the clinic sooner if symptoms persist or worsen.',
      safetyNotice: SAFETY_NOTICE,
    };
  }
}
