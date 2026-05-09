import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { MOCK_DENTALLY_SCENARIO } from '../data/mock-patients.data';
import { DentallyScenario, DentallySimulationRequest, DentallySimulationResult } from '../models/dentally.models';

@Injectable({ providedIn: 'root' })
export class MockDentallyIntegrationService {
  private readonly defaultScenario: DentallyScenario = MOCK_DENTALLY_SCENARIO;

  simulateSubmission(request: DentallySimulationRequest, selectedScenario?: DentallyScenario): Observable<DentallySimulationResult> {
    const scenario = selectedScenario ?? this.resolveScenario(request);
    const result = this.buildResult(scenario, request);

    return of(result).pipe(delay(150));
  }

  private resolveScenario(request: DentallySimulationRequest): DentallyScenario {
    const marker = `${request.answers.name ?? ''} ${request.answers.email ?? ''}`.toLowerCase();

    if (marker.includes('multi')) return 'multiple-matches';
    if (marker.includes('nomatch')) return 'no-match';
    if (marker.includes('apptmiss')) return 'appointment-missing';
    if (marker.includes('writefail')) return 'write-failure';
    if (marker.includes('apptfound')) return 'appointment-found';
    if (marker.includes('writesuccess')) return 'write-success';

    return this.defaultScenario;
  }

  private buildResult(
    scenario: DentallyScenario,
    request: DentallySimulationRequest
  ): DentallySimulationResult {
    const patientName = request.answers.name || 'unknown patient';
    const base: DentallySimulationResult = {
      scenario,
      patientLookup: {
        status: 'found',
        message: `Patient match found for ${patientName}.`,
      },
      appointmentLookup: {
        status: 'found',
        message: 'Emergency appointment placeholder found for today.',
      },
      writeResult: {
        status: 'success',
        message: 'Staff triage summary written to simulated Dentally timeline.',
      },
      submissionReference: `triage-${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };

    switch (scenario) {
      case 'multiple-matches':
        return {
          ...base,
          patientLookup: {
            status: 'multiple',
            message: 'Multiple patient matches found. Staff identity check required.',
          },
          appointmentLookup: {
            status: 'not-attempted',
            message: 'Appointment lookup paused until patient identity is confirmed.',
          },
          writeResult: {
            status: 'skipped',
            message: 'Write skipped pending patient identity confirmation.',
          },
        };
      case 'no-match':
        return {
          ...base,
          patientLookup: {
            status: 'not-found',
            message: 'No patient match found in simulated Dentally.',
          },
          appointmentLookup: {
            status: 'not-attempted',
            message: 'Appointment lookup not attempted because no patient was matched.',
          },
          writeResult: {
            status: 'skipped',
            message: 'Write skipped because no patient record was matched.',
          },
        };
      case 'appointment-missing':
        return {
          ...base,
          appointmentLookup: {
            status: 'missing',
            message: 'No suitable appointment placeholder found in the lookup window.',
          },
        };
      case 'write-failure':
        return {
          ...base,
          writeResult: {
            status: 'failure',
            message: 'Simulated write failure while saving the triage summary.',
          },
        };
      case 'appointment-found':
      case 'write-success':
      case 'patient-match-found':
      default:
        return base;
    }
  }
}
