import { describe, expect, it } from 'vitest';
import { cleanCity, isSettled, mergeCompetition } from './fis-continental';
import { eventSchema, type Competition, type SeasonEvent } from './schema';

const winner = { rank: 1, name: 'Clemens Aigner', nation: 'AUT' };

function event(...items: Partial<Competition>[]): SeasonEvent {
  return eventSchema.parse({
    slug: 'ruka',
    type: 'continental-cup',
    tags: [],
    fisEventId: 1,
    city: 'Ruka',
    countryCode: 'FI',
    hillName: null,
    timeZone: 'Europe/Helsinki',
    channels: [],
    competitions: items.map((item) => ({
      fisRaceId: 1,
      kind: 'individual',
      hillSize: null,
      date: '2026-12-12',
      time: '12:30',
      status: 'scheduled',
      ...item,
    })),
  });
}

function competition(item: Partial<Competition>): Competition {
  const [first] = event(item).competitions;

  if (!first) {
    throw new Error('No competition');
  }
  return first;
}

describe('cleanCity', () => {
  it('drops the state and restores the real spelling', () => {
    expect(cleanCity('Iron Mountain, MI')).toBe('Iron Mountain');
    expect(cleanCity('Wisla')).toBe('Wisła');
    expect(cleanCity('Sapporo Okuraymama')).toBe('Sapporo');
    expect(cleanCity('Kranj')).toBe('Kranj');
  });
});

describe('isSettled', () => {
  it('needs results and a few days after the last competition', () => {
    const complete = event({ results: [winner] });

    expect(isSettled(complete, '2026-12-14')).toBe(false);
    expect(isSettled(complete, '2026-12-20')).toBe(true);
    expect(isSettled(event({}), '2026-12-20')).toBe(false);
    expect(isSettled(event({ status: 'cancelled' }), '2026-12-20')).toBe(true);
  });
});

describe('mergeCompetition', () => {
  it('keeps the stored podium when the fresh page has none', () => {
    const stored = competition({ results: [winner] });

    expect(
      mergeCompetition(competition({ time: '13:00' }), stored),
    ).toMatchObject({ time: '13:00', results: [winner] });
  });

  it('drops the podium of a cancelled competition', () => {
    const stored = competition({ results: [winner] });

    expect(
      mergeCompetition(competition({ status: 'cancelled' }), stored).results,
    ).toEqual([]);
  });
});
