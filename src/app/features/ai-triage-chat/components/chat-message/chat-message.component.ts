import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChatMessage } from '../../models/chat.models';
import { AvatarAssistantComponent } from '../avatar-assistant/avatar-assistant.component';

@Component({
  selector: 'app-chat-message',
  imports: [AvatarAssistantComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="message-row" [class.message-row--user]="message().role === 'user'">
      @if (message().role === 'assistant') {
        <app-avatar-assistant size="thumb" [isSpeaking]="false" [voiceEnabled]="true"></app-avatar-assistant>
      }
      <p
        class="bubble"
        [class.bubble--warning]="message().kind === 'warning'"
        [class.bubble--disclaimer]="message().kind === 'disclaimer'"
        [class.bubble--status]="message().kind === 'status'"
        [class.bubble--result]="message().kind === 'result'">
        {{ message().text }}
      </p>
    </article>
  `,
  styles: [
    `
      .message-row {
        align-items: flex-end;
        display: flex;
        gap: 0.55rem;
        margin: 0.72rem 0;
        position: relative;
        z-index: 4;
      }

      .message-row--user {
        justify-content: flex-end;
      }

      .bubble {
        background: linear-gradient(180deg, #ffffff 0%, #fafdfe 100%);
        border: 1px solid var(--clinic-border);
        border-radius: 0.9rem 0.9rem 0.9rem 0.3rem;
        box-shadow: 0 8px 18px rgba(6, 26, 51, 0.07);
        color: var(--clinic-text);
        font-size: 0.91rem;
        line-height: 1.48;
        margin: 0;
        max-width: min(80%, 32rem);
        padding: 0.68rem 0.78rem;
        white-space: pre-wrap;
      }

      .message-row--user .bubble {
        background: linear-gradient(135deg, var(--clinic-teal) 0%, var(--clinic-teal-dark) 100%);
        border-color: var(--clinic-teal-dark);
        border-radius: 0.9rem 0.9rem 0.3rem 0.9rem;
        box-shadow: 0 8px 18px rgba(0, 140, 140, 0.18);
        color: #ffffff;
        font-weight: 700;
        max-width: min(58%, 20rem);
        text-align: center;
      }

      .bubble--warning {
        align-items: flex-start;
        background: var(--clinic-danger-bg);
        border-color: var(--clinic-danger-border);
        box-shadow: 0 8px 18px rgba(160, 21, 53, 0.08);
        color: var(--clinic-danger-text);
        display: inline-flex;
        gap: 0.5rem;
        font-weight: 700;
        max-width: min(82%, 33rem);
        padding: 0.82rem 0.95rem;
      }

      .bubble--warning::before {
        align-items: center;
        background: #ffffff;
        border: 1px solid var(--clinic-danger-border);
        border-radius: 50%;
        content: '!';
        display: inline-flex;
        flex: 0 0 auto;
        font-size: 0.75rem;
        height: 1.1rem;
        justify-content: center;
        line-height: 1;
        margin-top: 0.08rem;
        width: 1.1rem;
      }

      .bubble--disclaimer {
        background: #ffffff;
        border-color: var(--clinic-border);
        color: var(--clinic-muted);
      }

      .bubble--status,
      .bubble--result {
        background: #effbfc;
        border-color: var(--clinic-border);
        color: var(--clinic-teal-dark);
      }

      @media (max-width: 640px) {
        .bubble,
        .message-row--user .bubble,
        .bubble--warning {
          margin-left: 0;
          max-width: 86%;
        }
      }
    `,
  ],
})
export class ChatMessageComponent {
  readonly message = input.required<ChatMessage>();
  readonly isSpeaking = input(false);
}
