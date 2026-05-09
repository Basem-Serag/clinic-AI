import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { VoiceOutputPort, VoicePlaybackState } from './voice-output.port';

@Injectable({ providedIn: 'root' })
export class MockVoiceOutputService implements VoiceOutputPort {
  private readonly voiceStateSubject = new BehaviorSubject<VoicePlaybackState>({ status: 'idle' });
  private stopped = false;

  readonly voiceState$ = this.voiceStateSubject.asObservable();
  readonly isSpeaking$ = this.voiceState$.pipe(map((state) => state.status === 'speaking'));

  speak(text: string): Observable<VoicePlaybackState> {
    this.stopped = false;
    const estimatedDurationMs = Math.min(Math.max(text.length * 42, 900), 4200);

    return new Observable<VoicePlaybackState>((observer) => {
      const speaking: VoicePlaybackState = { status: 'speaking' };
      this.voiceStateSubject.next(speaking);
      observer.next(speaking);

      const subscription = timer(estimatedDurationMs)
        .pipe(map(() => (this.stopped ? { status: 'idle' } : { status: 'ended' }) as VoicePlaybackState))
        .subscribe((state) => {
          this.voiceStateSubject.next(state);
          observer.next(state);
          if (state.status !== 'speaking') {
            observer.complete();
          }
        });

      return () => subscription.unsubscribe();
    });
  }

  stop(): void {
    this.stopped = true;
    this.voiceStateSubject.next({ status: 'idle' });
  }
}
