import { TriageScoringService } from './triage-scoring.service';

describe('TriageScoringService', () => {
  const service = new TriageScoringService();

  it('returns RED for severe swelling', () => {
    const result = service.calculate({ swelling: 'severe' });

    expect(result.level).toBe('RED');
    expect(result.reasons).toContain('Severe swelling reported');
    expect(result.safeNextStep).toContain('seek urgent care');
  });

  it('returns AMBER for high pain', () => {
    const result = service.calculate({ painScore: 8, swelling: 'none', bleeding: 'none', trauma: 'none' });

    expect(result.level).toBe('AMBER');
    expect(result.reasons).toContain('Pain score 7-10');
  });

  it('returns GREEN when there are no red or amber flags', () => {
    const result = service.calculate({ painScore: 3, swelling: 'none', bleeding: 'none', trauma: 'none' });

    expect(result.level).toBe('GREEN');
  });
});
