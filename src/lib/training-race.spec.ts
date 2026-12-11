import { describe, expect, it } from 'vitest';
import { findTrainingRace } from './training-race';

const training = { kind: 'training', date: '2026-12-11' } as const;

function qualification(date: string, fisCodex?: string) {
  return { kind: 'qualification', date, fisCodex } as const;
}

describe('findTrainingRace', () => {
  it('picks the qualification of the same day', () => {
    const sameDay = qualification('2026-12-11', '0318');

    expect(
      findTrainingRace(training, [
        qualification('2026-12-12', '0009'),
        sameDay,
      ]),
    ).toBe(sameDay);
  });

  it('picks the next qualification when the training day has none', () => {
    const next = qualification('2026-12-12', '0009');

    expect(
      findTrainingRace(training, [
        { kind: 'team', date: '2026-12-11', fisCodex: '0321' },
        qualification('2026-12-10', '0001'),
        qualification('2026-12-13', '0002'),
        next,
      ]),
    ).toBe(next);
  });

  it('finds nothing without a later qualification with a codex', () => {
    expect(
      findTrainingRace(training, [
        qualification('2026-12-10', '0001'),
        qualification('2026-12-12'),
      ]),
    ).toBeUndefined();
  });
});
