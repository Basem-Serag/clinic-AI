import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DentallySimulationResult } from '../../models/dentally.models';
import { StaffTriageSummary, TriageUrgencyResult } from '../../models/triage.models';

@Component({
  selector: 'app-triage-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (urgency(); as result) {
      <section class="result-card" aria-label="Triage result">
        <div class="result-card__header">
          <span class="badge" [class.badge--red]="result.level === 'RED'" [class.badge--amber]="result.level === 'AMBER'" [class.badge--green]="result.level === 'GREEN'">
            {{ result.level }}
          </span>
          <h3>Urgency result</h3>
        </div>

        <p class="notice">{{ result.safetyNotice }}</p>
        <p class="emergency-warning">
          If symptoms feel life-threatening or swelling affects breathing, call emergency services now.
        </p>
        @if (result.level !== 'GREEN') {
          <p class="review-warning">Manual clinical review is required before this is treated as booked care.</p>
        }
        <p><strong>Safe next step:</strong> {{ result.safeNextStep }}</p>
        <ul>
          @for (reason of result.reasons; track reason) {
            <li>{{ reason }}</li>
          }
        </ul>

        @if (summary(); as staffSummary) {
          <div class="summary-box">
            <h4>Staff-facing triage summary</h4>
            <p><strong>{{ staffSummary.headline }}</strong></p>
            <p>{{ staffSummary.narrative }}</p>
            <p><strong>Recommended action:</strong> {{ staffSummary.recommendedAction }}</p>
          </div>
        }

        @if (dentallyResult(); as dentally) {
          <div class="summary-box">
            <h4>Simulated Dentally status</h4>
            <p><strong>Patient:</strong> {{ dentally.patientLookup.message }}</p>
            <p><strong>Appointment:</strong> {{ dentally.appointmentLookup.message }}</p>
            <p><strong>Write:</strong> {{ dentally.writeResult.message }}</p>
            <p><strong>Reference:</strong> {{ dentally.submissionReference }}</p>
          </div>
        }
      </section>
    }
  `,
  styles: [
    `
      .result-card {
        background: linear-gradient(180deg, #ffffff 0%, #f8fdfe 100%);
        border: 1px solid var(--clinic-border);
        border-radius: 1.05rem;
        box-shadow: 0 10px 22px rgba(6, 26, 51, 0.08);
        color: var(--clinic-text);
        font-size: 0.84rem;
        margin: 0.45rem 0.7rem;
        padding: 0.78rem;
      }

      .result-card__header {
        align-items: center;
        display: flex;
        gap: 0.5rem;
        margin-bottom: 0.1rem;
      }

      .result-card h3,
      .result-card h4,
      .result-card p {
        margin: 0 0 0.45rem;
      }

      .badge {
        border-radius: 999px;
        color: #ffffff;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 0.25rem 0.5rem;
      }

      .badge--red {
        background: #b91c1c;
        box-shadow: 0 0 0 3px rgba(185, 28, 28, 0.12);
      }

      .badge--amber {
        background: #b45309;
        box-shadow: 0 0 0 3px rgba(180, 83, 9, 0.13);
      }

      .badge--green {
        background: #047857;
        box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.13);
      }

      .notice {
        color: var(--clinic-muted);
      }

      .emergency-warning,
      .review-warning {
        border-radius: 0.78rem;
        font-weight: 700;
        line-height: 1.35;
        padding: 0.58rem 0.65rem;
      }

      .emergency-warning {
        background: var(--clinic-danger-bg);
        border: 1px solid var(--clinic-danger-border);
        color: var(--clinic-danger-text);
      }

      .review-warning {
        background: #effbfc;
        border: 1px solid var(--clinic-border);
        color: var(--clinic-teal-dark);
      }

      .result-card ul {
        margin: 0.2rem 0 0.3rem;
        padding-left: 1.1rem;
      }

      .result-card li {
        margin: 0 0 0.25rem;
      }

      .summary-box {
        background: #ffffff;
        border: 1px solid var(--clinic-border);
        border-radius: 0.8rem;
        margin-top: 0.55rem;
        padding: 0.6rem;
      }
    `,
  ],
})
export class TriageResultComponent {
  readonly urgency = input<TriageUrgencyResult | null>(null);
  readonly summary = input<StaffTriageSummary | null>(null);
  readonly dentallyResult = input<DentallySimulationResult | null>(null);
}
