import { DentallyScenario } from '../models/dentally.models';

export const MOCK_DENTALLY_SCENARIO: DentallyScenario = 'patient-match-found';

export const MOCK_PATIENTS = [
  {
    id: 'patient-1001',
    name: 'Alex Morgan',
    dateOfBirth: '1988-04-17',
    phone: '555-0123',
  },
] as const;
