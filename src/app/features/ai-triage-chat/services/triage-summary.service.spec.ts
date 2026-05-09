import { TriageSummaryService } from './triage-summary.service';

describe('TriageSummaryService', () => {
  const service = new TriageSummaryService();

  it('creates a staff-facing summary from answers and urgency', () => {
    const summary = service.create(
      {
        name: 'Jane Patient',
        mainConcern: 'tooth-pain',
        painScore: 8,
        swelling: 'mild',
        bleeding: 'none',
        trauma: 'none',
        symptomsDuration: 'today',
        preferredCallbackTime: 'asap',
      },
      {
        level: 'AMBER',
        reasons: ['Pain score 7-10'],
        safeNextStep: 'Request urgent callback.',
        safetyNotice: 'This is not a diagnosis.',
      }
    );

    expect(summary.headline).toBe('AMBER triage for Jane Patient');
    expect(summary.narrative).toContain('tooth pain');
    expect(summary.clinicalReviewRequired).toBe(true);
  });
});
