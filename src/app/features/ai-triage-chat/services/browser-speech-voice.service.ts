import { Injectable, NgZone, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { VoiceOutputPort, VoicePlaybackState } from './voice-output.port';

@Injectable({ providedIn: 'root' })
export class BrowserSpeechVoiceService implements VoiceOutputPort {
  private readonly zone = inject(NgZone);
  private readonly voiceStateSubject = new BehaviorSubject<VoicePlaybackState>({ status: 'idle' });
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private fallbackTimer: ReturnType<typeof window.setTimeout> | null = null;

  readonly voiceState$ = this.voiceStateSubject.asObservable();
  readonly isSpeaking$ = this.voiceState$.pipe(
    map((state) => state.status === 'speaking'),
    distinctUntilChanged()
  );

  speak(text: string): Observable<VoicePlaybackState> {
    return new Observable<VoicePlaybackState>((observer) => {
      this.stop();

      const preparedText = text.trim();
      if (!preparedText) {
        this.setVoiceState({ status: 'idle' }, observer);
        observer.complete();
        return undefined;
      }

      if (!this.canUseSpeechSynthesis()) {
        this.setVoiceState({
          status: 'error',
          message: 'Browser speech synthesis is unavailable.',
        }, observer);
        observer.complete();
        return undefined;
      }

      this.setVoiceState({ status: 'loading' }, observer);

      const utterance = new window.SpeechSynthesisUtterance(preparedText);
      utterance.rate = 0.94;
      utterance.pitch = 1.04;
      utterance.volume = 1;

      utterance.onstart = () => {
        this.zone.run(() => {
          this.clearFallbackTimer();
          this.setVoiceState({ status: 'speaking' }, observer);
        });
      };

      utterance.onend = () => {
        this.zone.run(() => {
          if (this.currentUtterance === utterance) {
            this.currentUtterance = null;
          }
          this.clearFallbackTimer();
          this.setVoiceState({ status: 'ended' }, observer);
          observer.complete();
        });
      };

      utterance.onerror = () => {
        this.zone.run(() => {
          if (this.currentUtterance === utterance) {
            this.currentUtterance = null;
          }
          this.clearFallbackTimer();
          this.setVoiceState({ status: 'error', message: 'Browser speech synthesis failed.' }, observer);
          observer.complete();
        });
      };

      this.currentUtterance = utterance;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      this.armStartFallback(observer);

      return () => {
        if (this.currentUtterance === utterance) {
          this.stop();
        }
      };
    });
  }

  stop(): void {
    if (!this.canUseSpeechSynthesis()) {
      this.currentUtterance = null;
      this.clearFallbackTimer();
      this.voiceStateSubject.next({ status: 'idle' });
      return;
    }

    if (this.currentUtterance) {
      this.currentUtterance.onstart = null;
      this.currentUtterance.onend = null;
      this.currentUtterance.onerror = null;
    }
    this.currentUtterance = null;
    this.clearFallbackTimer();
    window.speechSynthesis.cancel();
    this.voiceStateSubject.next({ status: 'idle' });
  }

  private canUseSpeechSynthesis(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.speechSynthesis !== 'undefined' &&
      typeof window.SpeechSynthesisUtterance !== 'undefined'
    );
  }

  private setVoiceState(state: VoicePlaybackState, observer?: { next: (state: VoicePlaybackState) => void }): void {
    this.voiceStateSubject.next(state);
    observer?.next(state);
  }

  private armStartFallback(observer: { next: (state: VoicePlaybackState) => void }): void {
    this.clearFallbackTimer();
    this.fallbackTimer = window.setTimeout(() => {
      if (this.currentUtterance && this.voiceStateSubject.value.status === 'loading') {
        console.warn('Speech synthesis did not emit onstart; showing speaking state as a fallback.');
        this.zone.run(() => this.setVoiceState({ status: 'speaking' }, observer));
      }
    }, 500);
  }

  private clearFallbackTimer(): void {
    if (!this.fallbackTimer) {
      return;
    }

    window.clearTimeout(this.fallbackTimer);
    this.fallbackTimer = null;
  }
}
