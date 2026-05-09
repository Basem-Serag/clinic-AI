import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DentallyScenario } from '../models/dentally.models';
import { StaffTriageSummary, TriageAnswers, TriageUrgencyLevel, TriageUrgencyResult } from '../models/triage.models';

export interface TriageSubmitResponse {
  submissionId: string;
  urgency: TriageUrgencyLevel;
  urgencyResult: TriageUrgencyResult;
  summary: string;
  staffSummary: StaffTriageSummary;
  dentally: {
    patientMatchStatus: 'matched' | 'multiple' | 'not-found';
    appointmentStatus: 'found' | 'missing' | 'not-attempted';
    writeStatus: 'success' | 'failure' | 'skipped';
  };
  manualReviewRequired: boolean;
}

@Injectable({ providedIn: 'root' })
export class TriageApiService {
  private readonly http = inject(HttpClient);

  submit(
    sessionId: string | undefined,
    answers: Partial<TriageAnswers>,
    mockScenario?: DentallyScenario
  ): Observable<TriageSubmitResponse> {
    return this.http.post<TriageSubmitResponse>(`${environment.apiBaseUrl}/triage/submit`, {
      sessionId,
      answers,
      mockScenario,
    });
  }
}
