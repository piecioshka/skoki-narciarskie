import { describe, expect, it } from 'vitest';
import { periodOf, withCountedStandings } from './cup-points';
import { buildEventSummary, reasonOf } from './event-summary';
import { getResults } from './results';
import type { SeasonEvent } from './schema';
import { getSeason } from './seasons';

// Checked against the "Standings" and "Nations Cup Standing" PDFs of FIS.
const season = getSeason('2026-2027', 'continental-cup');
const lookup = withCountedStandings(season, getResults);

function eventOf(slug: string): SeasonEvent {
  const event = season.events.find((item) => item.slug === slug);

  if (!event) {
    throw new Error(`No event ${slug}`);
  }
  return event;
}

describe('periodOf', () => {
  it('splits a season into summer and winter', () => {
    expect(periodOf('2026-10-04')).toBe('summer');
    expect(periodOf('2026-12-09')).toBe('winter');
    expect(periodOf('2027-03-13')).toBe('winter');
  });
});

describe('withCountedStandings', () => {
  it('counts the summer standing', () => {
    const results = lookup(7774);

    expect(results?.cupStanding).toHaveLength(53);
    expect(results?.cupStanding?.[0]).toEqual({
      rank: 1,
      name: 'Clemens Aigner',
      nation: 'AUT',
      points: 600,
    });
  });

  it('starts the winter from zero', () => {
    expect(lookup(7941)?.cupStanding?.[0]).toMatchObject({
      name: 'Simon Steinberger',
      points: 100,
    });
    expect(lookup(7904)?.nationsStanding?.slice(0, 3)).toEqual([
      { rank: 1, nation: 'AUT', points: 2191 },
      { rank: 2, nation: 'GER', points: 1029 },
      { rank: 3, nation: 'NOR', points: 754 },
    ]);
  });

  it('shares a place between equal points', () => {
    const seventh = lookup(7941)?.cupStanding?.filter(({ rank }) => rank === 7);

    expect(seventh?.map(({ name }) => name)).toEqual([
      'Jakub Wolny',
      'Adrian Thon Gundersrud',
    ]);
  });

  it('gives no standing after a competition without results', () => {
    const gap = withCountedStandings(season, (id) =>
      id === 7942 ? undefined : getResults(id),
    );

    expect(gap(7941)?.cupStanding).toBeDefined();
    expect(gap(7945)).toBeDefined();
    expect(gap(7945)?.cupStanding).toBeUndefined();
  });
});

describe('summary of a Continental Cup event', () => {
  const options = { homeNation: 'POL' };

  it('compares the standing with the one before the event', () => {
    const { cup } = buildEventSummary(
      season,
      eventOf('engelberg'),
      lookup,
      options,
    );

    expect(cup[0]).toMatchObject({ name: 'Lukas Haagen', previousRank: 2 });
  });

  it('does not compare the first winter event with the summer', () => {
    const { cup } = buildEventSummary(
      season,
      eventOf('lahti'),
      lookup,
      options,
    );

    expect(cup.every(({ previousRank }) => previousRank === null)).toBe(true);
  });
});

describe('reasonOf', () => {
  it.each([
    ['YC SCE C 1.2.1.1, +30mm SCE C 1.2.1.1 - Ski too long', 'Ski too long'],
    ['YC SCE C 4.4.6 (-5mm) SCE C 4.4.6 - Suit - Leg length', 'Leg length'],
    [
      'YC 1st round: Gloves - Construction | SCE C 12.2.1',
      'Gloves - Construction',
    ],
    ['YC SCE 4.4.7 - Crotch control', 'Crotch control'],
    ['YC Suit size +10 mm | SCE C 4.4.1', 'Suit size +10 mm'],
  ])('%s', (note, reason) => {
    expect(reasonOf(note)).toBe(reason);
  });
});
