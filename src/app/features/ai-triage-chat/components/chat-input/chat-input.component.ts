import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatInputConfig } from '../../models/chat.models';

@Component({
  selector: 'app-chat-input',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (config(); as currentConfig) {
      <form class="input-form" (ngSubmit)="onSubmit()">
        <label [for]="currentConfig.questionId">{{ currentConfig.label }}</label>
        <div class="input-row">
          <input
            [id]="currentConfig.questionId"
            [type]="currentConfig.inputType"
            [placeholder]="currentConfig.placeholder ?? ''"
            [disabled]="disabled()"
            [ngModel]="value()"
            (ngModelChange)="value.set($event)"
            name="chatInput" />
          <button type="submit" [disabled]="disabled()">Send</button>
        </div>
      </form>
    }
  `,
  styles: [
    `
      .input-form {
        margin-top: 0.42rem;
      }

      .input-form label {
        color: var(--clinic-muted);
        display: block;
        font-size: 0.76rem;
        font-weight: 700;
        margin-bottom: 0.28rem;
      }

      .input-row {
        display: flex;
        gap: 0.45rem;
      }

      .input-row input {
        background: #ffffff;
        border: 1px solid rgba(0, 140, 140, 0.22);
        border-radius: 999px;
        color: var(--clinic-text);
        flex: 1;
        font-size: 0.86rem;
        min-width: 0;
        padding: 0.58rem 0.72rem;
        transition: border-color 160ms ease, box-shadow 160ms ease;
      }

      .input-row input:focus {
        border-color: var(--clinic-teal);
        box-shadow: 0 0 0 3px rgba(46, 211, 208, 0.22);
        outline: none;
      }

      .input-row button {
        background: linear-gradient(135deg, var(--clinic-teal) 0%, var(--clinic-teal-dark) 100%);
        border: none;
        border-radius: 999px;
        box-shadow: 0 8px 16px rgba(0, 140, 140, 0.18);
        color: #ffffff;
        cursor: pointer;
        font-weight: 800;
        min-width: 4rem;
        padding: 0.58rem 0.82rem;
        transition: box-shadow 160ms ease, transform 160ms ease, background 160ms ease;
      }

      .input-row button:hover {
        background: var(--clinic-teal-dark);
        transform: translateY(-1px);
      }

      .input-row button:focus-visible {
        box-shadow: 0 0 0 3px rgba(46, 211, 208, 0.28);
        outline: none;
      }

      .input-row button:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
    `,
  ],
})
export class ChatInputComponent {
  readonly config = input<ChatInputConfig | null>(null);
  readonly disabled = input(false);
  readonly submitted = output<string>();

  readonly value = signal('');

  onSubmit(): void {
    const text = this.value().trim();
    if (!text || this.disabled()) {
      return;
    }

    this.submitted.emit(text);
    this.value.set('');
  }
}
