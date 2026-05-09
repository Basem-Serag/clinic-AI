import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ChatOption } from '../../models/chat.models';

@Component({
  selector: 'app-chat-options',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="options-grid">
      @for (option of options(); track option.id) {
        <button type="button" class="option-btn" [disabled]="disabled()" (click)="selected.emit(option)">
          {{ option.label }}
        </button>
      }
    </div>
  `,
  styles: [
    `
      .options-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 0.42rem;
        margin-bottom: 0.2rem;
      }

      .option-btn {
        background: rgba(255, 255, 255, 0.96);
        border: 1px solid rgba(0, 140, 140, 0.52);
        border-radius: 999px;
        box-shadow: 0 4px 10px rgba(6, 26, 51, 0.05);
        color: var(--clinic-teal-dark);
        cursor: pointer;
        font-size: 0.82rem;
        font-weight: 700;
        line-height: 1.2;
        padding: 0.48rem 0.68rem;
        transition: background 160ms ease, border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
      }

      .option-btn:hover {
        background: var(--clinic-light);
        border-color: var(--clinic-teal-dark);
        box-shadow: 0 7px 14px rgba(0, 140, 140, 0.1);
        transform: translateY(-1px);
      }

      .option-btn:focus-visible {
        box-shadow: 0 0 0 3px rgba(46, 211, 208, 0.28);
        outline: none;
      }

      .option-btn:disabled {
        cursor: not-allowed;
        opacity: 0.55;
        transform: none;
      }
    `,
  ],
})
export class ChatOptionsComponent {
  readonly options = input<ReadonlyArray<ChatOption>>([]);
  readonly disabled = input(false);
  readonly selected = output<ChatOption>();
}
