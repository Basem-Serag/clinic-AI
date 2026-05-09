import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  inject,
  output,
  signal,
  input,
  viewChild,
} from '@angular/core';
import { ChatOption } from '../../models/chat.models';
import { ChatFlowService } from '../../services/chat-flow.service';
import { DevMockScenarioService } from '../../services/dev-mock-scenario.service';
import { DentallyScenario } from '../../models/dentally.models';
import { ChatInputComponent } from '../chat-input/chat-input.component';
import { ChatMessageComponent } from '../chat-message/chat-message.component';
import { ChatOptionsComponent } from '../chat-options/chat-options.component';
import { TriageResultComponent } from '../triage-result/triage-result.component';
import { AvatarAssistantComponent } from '../avatar-assistant/avatar-assistant.component';

@Component({
  selector: 'app-chat-window',
  imports: [AvatarAssistantComponent, ChatMessageComponent, ChatOptionsComponent, ChatInputComponent, TriageResultComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="window-shell"
      [class.window-shell--open]="open()"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-title">
      <header class="window-header">
        <div class="assistant-hero" aria-hidden="true">
          <span class="assistant-hero__orb assistant-hero__orb--large"></span>
          <span class="assistant-hero__orb assistant-hero__orb--small"></span>
          <app-avatar-assistant
            size="hero"
            [isSpeaking]="flow.isSpeaking()"
            [showMouthOverlay]="true"
            [showEqualizer]="true"
            [status]="flow.isSpeaking() ? 'speaking' : flow.voiceState().status === 'loading' ? 'thinking' : 'ready'"
            [voiceEnabled]="flow.voiceEnabled()"></app-avatar-assistant>
        </div>

        <div class="header-copy">
          <h2 id="chat-title">Clinic Assistant</h2>
          <p>Emergency triage and callback requests</p>
          <span class="status-pill" [class.status-pill--speaking]="flow.isSpeaking()">
            {{ flow.isSpeaking() ? 'Speaking' : flow.voiceState().status === 'loading' ? 'Preparing voice' : 'Ready' }}
          </span>
          @if (flow.voiceState().status === 'error') {
            <p class="voice-error">{{ flow.voiceState().message ?? 'Voice unavailable in this browser' }}</p>
          }
        </div>

        <div class="header-actions">
          @if (devMockScenarios.enabled) {
            <label class="dev-scenario">
              <span>Mode:</span>
              <select
                aria-label="Mock Dentally scenario"
                [value]="devMockScenarios.selectedScenario()"
                (change)="onScenarioSelected($event)">
                @for (scenario of devMockScenarios.options; track scenario.value) {
                  <option [value]="scenario.value">{{ scenario.label }}</option>
                }
              </select>
            </label>
          }
          <button type="button" [attr.aria-pressed]="flow.voiceEnabled()" aria-label="Toggle assistant voice" (click)="onVoiceToggle()">
            <span class="button-icon" [class.button-icon--muted]="!flow.voiceEnabled()" aria-hidden="true"></span>
            <span>{{ flow.voiceEnabled() ? 'Voice' : 'Muted' }}</span>
          </button>
          <button type="button" aria-label="Restart chat" title="Restart chat" (click)="onRestart()">Reset</button>
          <button type="button" aria-label="Minimise chat" title="Minimise chat" (click)="onMinimise()">Min</button>
          <button type="button" class="icon-button" aria-label="Close chat" title="Close chat" (click)="onClose()">x</button>
        </div>
      </header>

      <main class="chat-body" #messagesPanel>
        <section class="messages" aria-live="polite">
          @for (message of flow.messages(); track message.id) {
            <app-chat-message
              [message]="message"
              [isSpeaking]="flow.isSpeaking() && flow.latestAssistantMessageId() === message.id"></app-chat-message>
          }

          @if (flow.isTyping()) {
            <article class="message-row">
              <p class="typing-indicator" aria-label="Assistant is typing">
                <span></span><span></span><span></span>
              </p>
            </article>
          }

          @if (flow.loadingLabel(); as loadingLabel) {
            <article class="message-row">
              <p class="loading-status" aria-live="polite" aria-busy="true">
                <span class="loading-status__spinner" aria-hidden="true"></span>
                {{ loadingLabel }}
              </p>
            </article>
          }

          <app-triage-result
            [urgency]="flow.urgency()"
            [summary]="flow.staffSummary()"
            [dentallyResult]="flow.latestSubmission()"></app-triage-result>
        </section>
      </main>

      @if (flow.error()) {
        <p class="error">{{ flow.error() }}</p>
      }

      <footer class="window-footer">
        <app-chat-options
          [options]="flow.options()"
          [disabled]="flow.isTyping() || flow.isSubmitting() || !!flow.loadingLabel()"
          (selected)="onOptionSelected($event)"></app-chat-options>

        <app-chat-input
          [config]="flow.inputConfig()"
          [disabled]="flow.isTyping() || flow.isSubmitting() || !!flow.loadingLabel()"
          (submitted)="onInputSubmitted($event)"></app-chat-input>
      </footer>
    </section>
  `,
  styles: [
    `
      :host {
        display: contents;
      }

      .window-shell {
        background: var(--clinic-surface);
        border: 1px solid rgba(215, 238, 240, 0.92);
        border-radius: 1rem;
        bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 4.35rem);
        box-shadow: 0 28px 64px rgba(6, 26, 51, 0.24), 0 10px 22px rgba(0, 140, 140, 0.1);
        display: flex;
        flex-direction: column;
        max-height: 78vh;
        overflow: hidden;
        opacity: 0;
        pointer-events: none;
        position: fixed;
        right: max(1rem, env(safe-area-inset-right));
        transform: translateY(0.75rem) scale(0.97);
        transform-origin: bottom right;
        transition: opacity 200ms ease, transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
        width: min(720px, calc(100vw - 1.5rem));
        z-index: 2300;
      }

      .window-shell--open {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0) scale(1);
      }

      .window-header {
        align-items: center;
        background:
          radial-gradient(circle at 8% 8%, rgba(46, 211, 208, 0.28) 0 7.5rem, transparent 7.6rem),
          radial-gradient(circle at 82% 16%, rgba(255, 255, 255, 0.12) 0 6rem, transparent 6.1rem),
          linear-gradient(135deg, var(--clinic-navy) 0%, var(--clinic-teal-dark) 54%, var(--clinic-teal) 100%);
        color: #ffffff;
        display: grid;
        gap: 0.9rem 1.05rem;
        grid-template-columns: minmax(12.2rem, 16rem) minmax(12rem, 1fr) minmax(12.2rem, auto);
        min-height: 12.5rem;
        overflow: hidden;
        padding: 0.95rem 1rem;
        position: relative;
      }

      .assistant-hero {
        align-self: stretch;
        background:
          linear-gradient(160deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.05)),
          radial-gradient(circle at 42% 8%, rgba(46, 211, 208, 0.28), transparent 54%);
        border: 1px solid rgba(255, 255, 255, 0.22);
        border-radius: 0.85rem;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 16px 36px rgba(6, 26, 51, 0.18);
        display: flex;
        grid-column: 1;
        justify-content: center;
        min-height: 10.7rem;
        overflow: hidden;
        position: relative;
      }

      .assistant-hero::after {
        background: linear-gradient(180deg, transparent 58%, rgba(6, 26, 51, 0.34) 100%);
        content: '';
        inset: 0;
        pointer-events: none;
        position: absolute;
        z-index: 2;
      }

      .assistant-hero__orb {
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 50%;
        position: absolute;
      }

      .assistant-hero__orb--large {
        background: rgba(46, 211, 208, 0.16);
        height: 7.4rem;
        left: -2.1rem;
        top: -1.4rem;
        width: 7.4rem;
      }

      .assistant-hero__orb--small {
        background: rgba(255, 255, 255, 0.12);
        bottom: 1rem;
        height: 3rem;
        right: 0.75rem;
        width: 3rem;
      }

      .assistant-hero app-avatar-assistant {
        align-self: flex-end;
        display: block;
        position: relative;
        z-index: 3;
      }

      .header-copy {
        grid-column: 2;
        min-width: 0;
        position: relative;
        z-index: 3;
      }

      .window-header h2 {
        color: #ffffff;
        font-size: 1.35rem;
        font-weight: 800;
        letter-spacing: 0;
        margin: 0;
      }

      .window-header p {
        color: rgba(255, 255, 255, 0.82);
        font-size: 0.84rem;
        margin: 0.28rem 0 0;
      }

      .status-pill {
        align-items: center;
        background: rgba(246, 251, 252, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 999px;
        color: #ffffff;
        display: inline-flex;
        font-size: 0.76rem;
        font-weight: 800;
        gap: 0.35rem;
        margin-top: 0.55rem;
        padding: 0.28rem 0.55rem;
      }

      .status-pill::before {
        background: var(--clinic-cyan);
        border-radius: 50%;
        content: '';
        height: 0.45rem;
        width: 0.45rem;
      }

      .status-pill--speaking {
        background: rgba(46, 211, 208, 0.18);
        border-color: rgba(167, 243, 242, 0.58);
        box-shadow: 0 0 0 3px rgba(46, 211, 208, 0.12);
      }

      .status-pill--speaking::before {
        animation: statusPulse 720ms ease-in-out infinite;
        box-shadow: 0 0 0 0 rgba(46, 211, 208, 0.36);
      }

      .voice-error {
        color: #ffe1e7;
        font-size: 0.76rem;
        font-weight: 700;
      }

      .header-actions {
        align-self: start;
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        grid-column: 3;
        justify-content: flex-end;
        max-width: 14.5rem;
        position: relative;
        z-index: 3;
      }

      .dev-scenario {
        align-items: center;
        display: flex;
        gap: 0.45rem;
        justify-content: flex-end;
        width: 100%;
      }

      .dev-scenario span {
        font-size: 0.7rem;
        font-weight: 700;
      }

      .dev-scenario select {
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.44);
        border-radius: 999px;
        color: var(--clinic-text);
        font-size: 0.78rem;
        max-width: 11.2rem;
        min-height: 2rem;
        padding: 0.2rem 0.55rem;
      }

      .header-actions button {
        align-items: center;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.24);
        border-radius: 999px;
        color: #ffffff;
        cursor: pointer;
        display: inline-flex;
        font-size: 0.78rem;
        font-weight: 700;
        gap: 0.25rem;
        line-height: 1.1;
        min-height: 2rem;
        min-width: 2rem;
        padding: 0.38rem 0.6rem;
        transition: background 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      .header-actions button:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: translateY(-1px);
      }

      .header-actions button:focus-visible,
      .dev-scenario select:focus-visible {
        box-shadow: 0 0 0 3px rgba(46, 211, 208, 0.42);
        outline: none;
      }

      .icon-button {
        justify-content: center;
        text-transform: uppercase;
        width: 2.35rem;
      }

      .button-icon {
        background: var(--clinic-cyan);
        border-radius: 999px;
        box-shadow: 0 0 0 3px rgba(46, 211, 208, 0.18);
        height: 0.36rem;
        position: relative;
        width: 0.36rem;
      }

      .button-icon--muted {
        background: #cbd5e1;
      }

      .chat-body {
        background:
          radial-gradient(circle at 92% 8%, rgba(46, 211, 208, 0.12) 0 5rem, transparent 5.1rem),
          linear-gradient(180deg, var(--clinic-light) 0%, #ffffff 48%, #f8fbfc 100%);
        flex: 1;
        min-height: 0;
        overflow: auto;
        scrollbar-color: rgba(0, 140, 140, 0.38) transparent;
        scrollbar-width: thin;
      }

      .chat-body::-webkit-scrollbar {
        width: 0.55rem;
      }

      .chat-body::-webkit-scrollbar-thumb {
        background: rgba(0, 140, 140, 0.26);
        border-radius: 999px;
      }

      .messages {
        padding: 1rem 1.15rem 1.45rem;
      }

      .message-row {
        display: flex;
        margin: 0.4rem 0;
      }

      .typing-indicator {
        align-items: center;
        background: #ffffff;
        border: 1px solid var(--clinic-border);
        border-radius: 999px;
        box-shadow: 0 8px 18px rgba(6, 26, 51, 0.06);
        display: inline-flex;
        gap: 0.25rem;
        margin: 0;
        padding: 0.45rem 0.6rem;
      }

      .loading-status {
        align-items: center;
        background: #ffffff;
        border: 1px solid var(--clinic-border);
        border-radius: 999px;
        box-shadow: 0 8px 18px rgba(6, 26, 51, 0.06);
        color: var(--clinic-teal-dark);
        display: inline-flex;
        font-size: 0.84rem;
        font-weight: 700;
        gap: 0.45rem;
        line-height: 1.2;
        margin: 0;
        padding: 0.5rem 0.68rem;
      }

      .loading-status__spinner {
        animation: spin 780ms linear infinite;
        border: 2px solid var(--clinic-border);
        border-right-color: var(--clinic-teal-dark);
        border-radius: 50%;
        height: 0.82rem;
        width: 0.82rem;
      }

      .typing-indicator span {
        animation: bounce 1.1s infinite;
        background: var(--clinic-teal);
        border-radius: 50%;
        display: block;
        height: 0.35rem;
        width: 0.35rem;
      }

      .typing-indicator span:nth-child(2) {
        animation-delay: 0.1s;
      }

      .typing-indicator span:nth-child(3) {
        animation-delay: 0.2s;
      }

      .error {
        background: var(--clinic-danger-bg);
        border-top: 1px solid var(--clinic-danger-border);
        color: var(--clinic-danger-text);
        font-size: 0.85rem;
        margin: 0;
        padding: 0.55rem 1rem;
      }

      .window-footer {
        backdrop-filter: blur(14px);
        background: rgba(255, 255, 255, 0.94);
        border-top: 1px solid var(--clinic-border);
        box-shadow: 0 -10px 24px rgba(6, 26, 51, 0.04);
        flex-shrink: 0;
        padding: 0.72rem 0.9rem 0.8rem;
        position: relative;
        z-index: 4;
      }

      @keyframes bounce {
        0%,
        80%,
        100% {
          transform: translateY(0);
        }

        40% {
          transform: translateY(-3px);
        }
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes statusPulse {
        0%,
        100% {
          transform: scale(0.86);
        }

        50% {
          transform: scale(1.16);
        }
      }

      @media (max-width: 640px) {
        .window-shell {
          border-radius: 1.05rem 1.05rem 0 0;
          bottom: 0;
          height: min(94vh, 760px);
          max-height: none;
          right: 0;
          width: 100vw;
        }

        .window-header {
          align-items: flex-start;
          gap: 0.75rem;
          grid-template-columns: minmax(7.8rem, 9rem) minmax(0, 1fr);
          min-height: auto;
          padding: 0.8rem;
        }

        .assistant-hero {
          min-height: 8.4rem;
        }

        .header-copy {
          grid-column: 2;
        }

        .header-actions {
          grid-column: 1 / -1;
          flex-wrap: wrap;
          justify-content: flex-start;
          max-width: none;
        }

        .chat-body {
          min-height: 0;
        }

        .messages {
          padding: 0.85rem;
        }
      }
    `,
  ],
})
export class ChatWindowComponent implements OnInit, AfterViewChecked, OnDestroy {
  readonly open = input(true);
  readonly closed = output<void>();
  readonly minimised = output<void>();
  readonly flow = inject(ChatFlowService);
  readonly devMockScenarios = inject(DevMockScenarioService);

  private readonly messagesPanel = viewChild<ElementRef<HTMLElement>>('messagesPanel');
  private readonly shouldScrollBottom = signal(false);
  private lastScrollKey = '';

  async ngOnInit(): Promise<void> {
    await this.flow.ensureStarted();
    this.shouldScrollBottom.set(true);
  }

  ngAfterViewChecked(): void {
    const scrollKey = [
      this.flow.messages().length,
      this.flow.isTyping(),
      this.flow.loadingLabel() ?? '',
      this.flow.options().length,
      this.flow.inputConfig()?.questionId ?? '',
      !!this.flow.urgency(),
    ].join('|');

    if (scrollKey !== this.lastScrollKey) {
      this.lastScrollKey = scrollKey;
      this.shouldScrollBottom.set(true);
    }

    if (!this.shouldScrollBottom()) {
      return;
    }

    const panel = this.messagesPanel()?.nativeElement;
    if (!panel) {
      return;
    }

    panel.scrollTop = panel.scrollHeight;
    this.shouldScrollBottom.set(false);
  }

  ngOnDestroy(): void {
    this.flow.stopVoice();
  }

  async onOptionSelected(option: ChatOption): Promise<void> {
    await this.flow.chooseOption(option);
    this.shouldScrollBottom.set(true);
  }

  async onInputSubmitted(text: string): Promise<void> {
    await this.flow.submitInput(text);
    this.shouldScrollBottom.set(true);
  }

  async onRestart(): Promise<void> {
    await this.flow.restartChat({ speakIntro: false });
    this.shouldScrollBottom.set(true);
  }

  onVoiceToggle(): void {
    this.flow.toggleVoice();
  }

  async onScenarioSelected(event: Event): Promise<void> {
    this.devMockScenarios.setScenario((event.target as HTMLSelectElement).value as DentallyScenario);
    await this.flow.restartChat({ speakIntro: false });
    this.shouldScrollBottom.set(true);
  }

  onMinimise(): void {
    this.flow.stopVoice();
    this.minimised.emit();
  }

  onClose(): void {
    this.flow.stopVoice();
    this.closed.emit();
  }
}
