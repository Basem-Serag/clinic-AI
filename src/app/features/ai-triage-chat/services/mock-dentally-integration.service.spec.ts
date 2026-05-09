import { firstValueFrom } from 'rxjs';
import { MockDentallyIntegrationService } from './mock-dentally-integration.service';

describe('MockDentallyIntegrationService', () => {
  const service = new MockDentallyIntegrationService();

  it('returns the default patient match scenario', async () => {
    const result = await firstValueFrom(
      service.simulateSubmission({
        answers: { name: 'Alex Morgan' },
        urgency: 'GREEN',
        summary: {
          headline: 'GREEN triage for Alex Morgan',
          narrative: 'Routine triage.',
          recommendedAction: 'Routine advice.',
          clinicalReviewRequired: false,
        },
      })
    );

    expect(result.patientLookup.status).toBe('found');
    expect(result.writeResult.status).toBe('success');
    expect(result.submissionReference).toMatch(/^triage-/);
  });

  it('can simulate no patient match from test marker data', async () => {
    const result = await firstValueFrom(
      service.simulateSubmission({
        answers: { name: 'nomatch patient' },
        urgency: 'AMBER',
        summary: {
          headline: 'AMBER triage',
          narrative: 'Needs review.',
          recommendedAction: 'Callback.',
          clinicalReviewRequired: true,
        },
      })
    );

    expect(result.patientLookup.status).toBe('not-found');
    expect(result.writeResult.status).toBe('skipped');
  });

  it('can force a selected developer scenario without marker data', async () => {
    const result = await firstValueFrom(
      service.simulateSubmission(
        {
          answers: { name: 'Alex Morgan' },
          urgency: 'AMBER',
          summary: {
            headline: 'AMBER triage',
            narrative: 'Needs review.',
            recommendedAction: 'Callback.',
            clinicalReviewRequired: true,
          },
        },
        'write-failure'
      )
    );

    expect(result.patientLookup.status).toBe('found');
    expect(result.appointmentLookup.status).toBe('found');
    expect(result.writeResult.status).toBe('failure');
  });
});
