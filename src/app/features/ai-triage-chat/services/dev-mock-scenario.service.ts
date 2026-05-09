import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { DentallyScenario } from '../models/dentally.models';

export interface DevMockScenarioOption {
  value: DentallyScenario;
  label: string;
}

export const DEV_MOCK_SCENARIOS: readonly DevMockScenarioOption[] = [
  { value: 'patient-match-found', label: 'Patient matched' },
  { value: 'multiple-matches', label: 'Multiple patient matches' },
  { value: 'no-match', label: 'No patient found' },
  { value: 'appointment-found', label: 'Appointment found' },
  { value: 'appointment-missing', label: 'Appointment missing' },
  { value: 'write-success', label: 'Dentally write success' },
  { value: 'write-failure', label: 'Dentally write failure' },
];

@Injectable({ providedIn: 'root' })
export class DevMockScenarioService {
  readonly enabled = environment.showDevMockScenarioSwitcher === true;
  readonly options = DEV_MOCK_SCENARIOS;

  private readonly selectedScenarioState = signal<DentallyScenario>(
    environment.defaultMockDentallyScenario ?? 'patient-match-found'
  );

  readonly selectedScenario = computed(() => this.selectedScenarioState());

  setScenario(scenario: DentallyScenario): void {
    if (!this.options.some((option) => option.value === scenario)) {
      return;
    }

    this.selectedScenarioState.set(scenario);
  }
}
