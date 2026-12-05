import { describe, expect, it } from 'vitest';
import { podiumFromResults } from './podium';
import type { CompetitionResults } from './schema';
import { getSeason } from './seasons';

const jump = {
  round: 1,
  speed: 90,
  distance: 130,
  marks: [18, 18, 18, 18, 18],
  judgePoints: 54,
  gate: 10,
  gatePoints: 0,
  wind: 0,
  windPoints: 0,
  points: 130,
};

function athlete(
  rank: number | null,
  name: [string, string],
  extra: Partial<NonNullable<CompetitionResults['athletes']>[number]> = {},
) {
  return {
    rank,
    bib: 1,
    givenName: name[0],
    familyName: name[1],
    nation: 'AUT',
    jumps: [jump],
    total: 100,
    status: 'ranked' as const,
    advanced: true,
    ...extra,
  };
}

const base = {
  fisRaceId: 1,
  sourceUrl: 'https://example.com/a.pdf',
  judges: [],
};

describe('podiumFromResults', () => {
  it('takes the first three athletes, ties included', () => {
    const results: CompetitionResults = {
      ...base,
      athletes: [
        athlete(1, ['Stephan', 'Embacher']),
        athlete(2, ['Halvor Egner', 'Granerud'], { nation: 'NOR' }),
        athlete(3, ['Raffael', 'Zimmermann']),
        athlete(3, ['Jan', 'Hoerl']),
        athlete(5, ['Daniel', 'Tschofenig']),
        athlete(null, ['Someone', 'Else'], { status: 'disqualified' }),
      ],
    };

    expect(podiumFromResults(results)).toEqual([
      { rank: 1, name: 'Stephan Embacher', nation: 'AUT' },
      { rank: 2, name: 'Halvor Egner Granerud', nation: 'NOR' },
      { rank: 3, name: 'Raffael Zimmermann', nation: 'AUT' },
      { rank: 3, name: 'Jan Hoerl', nation: 'AUT' },
    ]);
  });

  it('takes the first three teams without names', () => {
    const results: CompetitionResults = {
      ...base,
      teams: [1, 2, 3, 4].map((rank, index) => ({
        rank,
        bib: rank,
        nation: ['NOR', 'JPN', 'AUT', 'POL'][index] ?? 'POL',
        total: 500 - rank,
        advanced: true,
        members: [],
      })),
    };

    expect(podiumFromResults(results)).toEqual([
      { rank: 1, nation: 'NOR' },
      { rank: 2, nation: 'JPN' },
      { rank: 3, nation: 'AUT' },
    ]);
  });

  it('is empty without results', () => {
    expect(podiumFromResults(undefined)).toEqual([]);
  });
});

describe('season podiums', () => {
  // Lillehammer 2026 has full results but no podium in the season file.
  const lillehammer = getSeason('2026-2027').events.find(
    (event) => event.slug === 'lillehammer',
  );

  it('fills the podium of a finished competition from its results', () => {
    const individual = lillehammer?.competitions.find(
      (competition) => competition.fisRaceId === 7795,
    );

    expect(individual?.results.map((place) => place.name)).toEqual([
      'Stephan Embacher',
      'Halvor Egner Granerud',
      'Raffael Zimmermann',
    ]);
  });

  it('leaves qualifications without a podium', () => {
    const qualification = lillehammer?.competitions.find(
      (competition) => competition.fisRaceId === 7796,
    );

    expect(qualification?.results).toEqual([]);
  });
});
