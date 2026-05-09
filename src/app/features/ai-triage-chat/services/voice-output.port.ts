import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

export type VoiceState = 'idle' | 'loading' | 'speaking' | 'ended' | 'error';
export type VoicePlaybackStatus = VoiceState;

export interface VoicePlaybackState {
  status: VoiceState;
  message?: string;
}

/*
 * Keep voice behind this port. Production TTS should later be swapped in here
 * through a backend/serverless endpoint, never by exposing OpenAI keys in Angular.
 * Upgrade paths: OpenAI TTS via backend, Azure TTS visemes, Rhubarb/WebAssembly
 * lip-sync, or a Three.js avatar with blend-shape driven mouth poses.
 */
export abstract class VoiceOutputPort {
  abstract readonly voiceState$: Observable<VoicePlaybackState>;
  abstract readonly isSpeaking$: Observable<boolean>;
  abstract speak(text: string): Observable<VoicePlaybackState>;
  abstract stop(): void;
}

export const VOICE_OUTPUT_PORT = new InjectionToken<VoiceOutputPort>('VoiceOutputPort');
