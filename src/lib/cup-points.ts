// Standings of the Continental Cup after each competition, counted from the
// full results. FIS prints them too, but the layout of those PDFs changes
// during the season, and the points follow from the places alone.
import type { ResultsLookup } from './event-summary';
import type { Competition, Season, StandingRow } from './schema';

/** Points of the places 1 to 30, the same in both cups. */
const POINTS = [
  100, 80, 60, 50, 45, 40, 36, 32, 29, 26, 24, 22, 20, 18, 16, 15, 14, 13, 12,
  11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1,
];

export type CupPeriod = 'summer' | 'winter';

/** The Continental Cup has separate standings for the summer and the winter. */
export function periodOf(date: string): CupPeriod {
  const month = Number(date.slice(5, 7));

  return month >= 5 && month <= 10 ? 'summer' : 'winter';
}

/** Rows with their places, best first; equal points share a place. */
function ranked(rows: Omit<StandingRow, 'rank'>[]): StandingRow[] {
  const sorted = [...rows].sort((a, b) => b.points - a.points);

  return sorted.map((row) => ({
    ...row,
    rank: sorted.findIndex((other) => other.points === row.points) + 1,
  }));
}

function addPoints(
  table: Map<string, Omit<StandingRow, 'rank'>>,
  key: string,
  row: Omit<StandingRow, 'rank'>,
): void {
  const points = (table.get(key)?.points ?? 0) + row.points;

  table.set(key, { ...row, points });
}

/**
 * Wraps a lookup so that every result carries the overall and the Nations Cup
 * standing after its competition. A competition without results breaks the
 * count, so the later ones of that period get no standing.
 */
export function withCountedStandings(
  season: Season,
  lookup: ResultsLookup,
): ResultsLookup {
  const standings = new Map<
    number,
    { cupStanding: StandingRow[]; nationsStanding: StandingRow[] }
  >();
  const competitions = season.events
    .flatMap((event) => event.competitions)
    .filter(
      ({ kind, status }) => kind === 'individual' && status !== 'cancelled',
    );
  const ofPeriod = (period: CupPeriod): Competition[] =>
    competitions.filter(({ date }) => periodOf(date) === period);

  for (const period of [ofPeriod('summer'), ofPeriod('winter')]) {
    const athletes = new Map<string, Omit<StandingRow, 'rank'>>();
    const nations = new Map<string, Omit<StandingRow, 'rank'>>();

    for (const { fisRaceId } of period) {
      const results = lookup(fisRaceId);

      if (fisRaceId === null || !results) {
        break;
      }
      for (const athlete of results.athletes ?? []) {
        const points =
          athlete.rank === null ? undefined : POINTS[athlete.rank - 1];

        if (points !== undefined) {
          const name = `${athlete.givenName} ${athlete.familyName}`;
          const { nation } = athlete;

          addPoints(athletes, `${name} ${nation}`, { name, nation, points });
          addPoints(nations, nation, { nation, points });
        }
      }
      standings.set(fisRaceId, {
        cupStanding: ranked([...athletes.values()]),
        nationsStanding: ranked([...nations.values()]),
      });
    }
  }
  return (fisRaceId) => {
    const results = lookup(fisRaceId);

    return results && { ...results, ...standings.get(results.fisRaceId) };
  };
}
