import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface VoiceSpeakResponse {
  mode: 'browser-speech' | 'backend-tts';
  text: string;
  audioUrl: string | null;
  realisticSpeechAvailable: boolean;
  fallbackReason?: string;
}

@Injectable({ providedIn: 'root' })
export class VoiceApiService {
  private readonly http = inject(HttpClient);

  speak(text: string): Observable<VoiceSpeakResponse> {
    return this.http.post<VoiceSpeakResponse>(`${environment.apiBaseUrl}/voice/speak`, { text });
  }
}
