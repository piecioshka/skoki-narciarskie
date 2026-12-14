import { describe, expect, it } from 'vitest';
import {
  buildEventSummary,
  droppedMarks,
  hasEventSummary,
} from './event-summary';
import { getResults } from './results';
import type { SeasonEvent } from './schema';
import { getSeason } from './seasons';

// The stored results of a finished event do not change, so the summary is
// checked against the real ones: Ruka, November 2026.
const season = getSeason('2026-2027');

function eventOf(slug: string): SeasonEvent {
  const event = season.events.find((item) => item.slug === slug);

  if (!event) {
    throw new Error(`No event ${slug}`);
  }
  return event;
}

const ruka = buildEventSummary(season, eventOf('ruka'), getResults, {
  homeNation: 'POL',
});

describe('hasEventSummary', () => {
  it('is true once every competition has its results', () => {
    expect(hasEventSummary(eventOf('ruka'), getResults)).toBe(true);
  });

  it('is false while results are missing', () => {
    expect(hasEventSummary(eventOf('ruka'), () => undefined)).toBe(false);
  });
});

describe('buildEventSummary', () => {
  it('lists the podium of every competition, without qualifications', () => {
    expect(
      ruka.competitions.map((competition) => [
        competition.kind,
        competition.date,
        competition.podium.map((place) => place.name),
        competition.margin,
      ]),
    ).toEqual([
      [
        'individual',
        '2026-11-28',
        ['Stephan Embacher', 'Sandro Hauswirth', 'Marius Lindvik'],
        6.9,
      ],
      [
        'individual',
        '2026-11-29',
        ['Stephan Embacher', 'Isak Andreas Langmo', 'Jan Hoerl'],
        3,
      ],
    ]);
  });

  it('lists the home athletes in every competition and qualification', () => {
    expect(ruka.home.map((item) => item.kind)).toEqual([
      'qualification',
      'individual',
      'qualification',
      'individual',
    ]);
    expect(ruka.home[0]?.athletes.find((item) => !item.advanced)).toMatchObject(
      { name: 'Dawid Kubacki', rank: 54 },
    );
    expect(ruka.home[1]?.athletes[0]).toMatchObject({
      name: 'Kacper Tomasiak',
      rank: 15,
      distances: [139.5, 128],
      total: 264.9,
    });
  });

  it('compares the Nations Cup with the table before the event', () => {
    expect(ruka.nations.find((row) => row.nation === 'SUI')).toEqual({
      nation: 'SUI',
      rank: 5,
      previousRank: 6,
      points: 273,
      gained: 165,
    });
    expect(ruka.nations.find((row) => row.nation === 'POL')).toMatchObject({
      rank: 8,
      previousRank: 8,
      gained: 36,
    });
  });

  it('compares the overall standings as well', () => {
    expect(ruka.cup[0]).toEqual({
      name: 'Stephan Embacher',
      nation: 'AUT',
      rank: 1,
      previousRank: 1,
      points: 345,
      gained: 200,
    });
  });

  it('names the favourites who failed, best ranked first', () => {
    expect(
      ruka.flops.map((flop) => [flop.name, flop.type, flop.overallRank]),
    ).toEqual([
      ['Raffael Zimmermann', 'not-qualified', 3],
      ['Halvor Egner Granerud', 'no-final-round', 4],
      ['Isak Andreas Langmo', 'dropped', 5],
      ['Naoki Nakamura', 'dropped', undefined],
    ]);
    expect(ruka.flops[2]).toMatchObject({ firstRoundRank: 4, rank: 30 });
  });

  it('keeps disqualifications apart, with the reason alone', () => {
    expect(
      ruka.disqualified.map((flop) => [flop.name, flop.kind, flop.note]),
    ).toEqual([
      ['Henry Loher', 'individual', 'Ski too long'],
      ['Ilya Mizernykh', 'qualification', 'Boots sole height'],
    ]);
  });

  it('ranks the jumps by the judges and by distance', () => {
    expect(ruka.bestMarks[0]).toMatchObject({
      name: 'Stephan Embacher',
      judgePoints: 57,
      marks: [19, 19, 18.5, 19, 19],
    });
    expect(ruka.longestJumps[0]).toMatchObject({
      name: 'Isak Andreas Langmo',
      distance: 149,
    });
    expect(ruka.bestMarks).toHaveLength(5);
  });

  it('finds the biggest climb and the youngest and oldest scorers', () => {
    expect(ruka.climbs[0]).toMatchObject({
      name: 'Artti Aigro',
      firstRoundRank: 26,
      rank: 12,
    });
    expect(ruka.youngest).toMatchObject({ name: 'Henry Loher', age: 18 });
    expect(ruka.oldest).toMatchObject({ name: 'Pius Paschke', age: 36 });
  });

  it('finds the biggest drops of the final round', () => {
    expect(ruka.drops[0]).toMatchObject({
      name: 'Isak Andreas Langmo',
      firstRoundRank: 4,
      rank: 30,
    });
    expect(ruka.drops).toHaveLength(5);
    expect(ruka.drops.every((item) => item.rank > item.firstRoundRank)).toBe(
      true,
    );
    expect(ruka.climbs.every((item) => item.rank < item.firstRoundRank)).toBe(
      true,
    );
  });

  it('lists the teams of the final round of a team competition', () => {
    const titisee = buildEventSummary(
      season,
      eventOf('titisee-neustadt'),
      getResults,
      { homeNation: 'POL' },
    );
    const team = titisee.home.find((item) => item.kind === 'team');

    expect(team?.finalists?.map((item) => item.nation)).toEqual([
      'AUT',
      'JPN',
      'NOR',
      'SUI',
      'USA',
      'GER',
      'SLO',
      'POL',
    ]);
    expect(team?.finalists?.at(-1)).toEqual({
      rank: 8,
      nation: 'POL',
      total: 867.9,
    });
    expect(ruka.home[1]?.finalists).toBeUndefined();
  });

  it('uses last season to name the favourites of the first event', () => {
    const first = buildEventSummary(
      season,
      eventOf('lillehammer'),
      getResults,
      {
        homeNation: 'POL',
        fallbackStanding: [
          { rank: 1, name: 'Henry Loher', nation: 'USA', points: 100 },
        ],
      },
    );

    expect(first.nations.every((row) => row.previousRank === null)).toBe(true);
    expect(first.competitions[0]?.kind).toBe('mixed-team');
    expect(first.competitions[0]?.podium[0]).toMatchObject({
      nation: 'NOR',
      members: expect.arrayContaining(['Marius Lindvik']),
    });
    expect(first.home.some((item) => item.team?.rank === 7)).toBe(true);
  });
});

describe('droppedMarks', () => {
  it('drops the highest and the lowest mark', () => {
    expect(droppedMarks([18.5, 19, 18.5, 17.5, 19])).toEqual([1, 3]);
  });

  it('drops only one of several equal marks', () => {
    expect(droppedMarks([19, 19, 18.5, 19, 19])).toEqual([0, 2]);
  });

  it('drops two different marks when all five are equal', () => {
    expect(droppedMarks([18, 18, 18, 18, 18])).toEqual([0, 1]);
  });

  it('leaves the counted marks summing to the judge points', () => {
    const marks = [19, 18.5, 18, 19, 19];
    const dropped = droppedMarks(marks);
    const counted = marks.filter((_mark, index) => !dropped.includes(index));

    expect(counted.reduce((sum, mark) => sum + mark, 0)).toBe(56.5);
  });
});
