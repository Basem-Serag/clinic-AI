import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ChatInputConfig, ChatMessageKind, ChatOption } from '../models/chat.models';
import { StaffTriageSummary, TriageAnswers, TriageUrgencyResult } from '../models/triage.models';

export interface ChatApiRequest {
  sessionId?: string;
  message?: string;
  selectedOptionId?: string;
  currentStep?: string | null;
  answers?: Partial<TriageAnswers>;
}

export interface ChatApiResponse {
  sessionId: string;
  assistantMessage: string;
  messageKind: ChatMessageKind;
  options: ChatOption[];
  input?: ChatInputConfig | null;
  nextStep: string | null;
  answers: Partial<TriageAnswers>;
  isComplete: boolean;
  urgency?: TriageUrgencyResult;
  summary?: StaffTriageSummary;
}

@Injectable({ providedIn: 'root' })
export class ChatApiService {
  private readonly http = inject(HttpClient);

  sendMessage(request: ChatApiRequest): Observable<ChatApiResponse> {
    return this.http.post<ChatApiResponse>(`${environment.apiBaseUrl}/chat/message`, request);
  }
}
