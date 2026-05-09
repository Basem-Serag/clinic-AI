import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { AvatarAssistantComponent } from '../avatar-assistant/avatar-assistant.component';

@Component({
  selector: 'app-chat-fab',
  imports: [AvatarAssistantComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="chat-fab" aria-label="Open live chat with clinic assistant" (click)="opened.emit()">
      <app-avatar-assistant size="fab" [voiceEnabled]="true"></app-avatar-assistant>
      <span>Live chat</span>
    </button>
  `,
  styles: [
    `
      .chat-fab {
        align-items: center;
        animation: fabPulse 2600ms ease-in-out infinite;
        background: linear-gradient(135deg, var(--clinic-teal) 0%, var(--clinic-teal-dark) 48%, var(--clinic-navy) 100%);
        border: 2px solid rgba(255, 255, 255, 0.78);
        border-radius: 999px;
        bottom: max(0.9rem, env(safe-area-inset-bottom));
        box-shadow: 0 16px 34px rgba(6, 26, 51, 0.24), 0 7px 14px rgba(0, 140, 140, 0.16);
        color: #ffffff;
        cursor: pointer;
        display: inline-flex;
        font-size: 0.94rem;
        font-weight: 800;
        gap: 0.56rem;
        min-width: 0;
        padding: 0.38rem 0.9rem 0.38rem 0.42rem;
        position: fixed;
        right: max(1rem, env(safe-area-inset-right));
        transition: box-shadow 180ms ease, transform 180ms ease;
        z-index: 2200;
      }

      .chat-fab:hover {
        box-shadow: 0 20px 42px rgba(6, 26, 51, 0.28), 0 9px 18px rgba(0, 140, 140, 0.18);
        transform: translateY(-2px);
      }

      .chat-fab:focus-visible {
        box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.95), 0 0 0 7px rgba(46, 211, 208, 0.55);
        outline: none;
      }

      @keyframes fabPulse {
        0%,
        100% {
          box-shadow: 0 16px 34px rgba(6, 26, 51, 0.24), 0 7px 14px rgba(0, 140, 140, 0.16);
        }

        50% {
          box-shadow: 0 18px 38px rgba(6, 26, 51, 0.26), 0 0 0 7px rgba(46, 211, 208, 0.12);
        }
      }

      @media (max-width: 480px) {
        .chat-fab {
          bottom: max(0.75rem, env(safe-area-inset-bottom));
          padding-right: 0.78rem;
          right: max(0.75rem, env(safe-area-inset-right));
        }
      }
    `,
  ],
})
export class ChatFabComponent {
  readonly opened = output<void>();
}
