import type { Competition, CompetitionResults } from './schema';

type Podium = Competition['results'];

const PODIUM_RANK = 3;

/**
 * The podium of a competition read from its full results, in the shape the
 * season files keep it; ties on third place all stay.
 */
export function podiumFromResults(
  results: CompetitionResults | undefined,
): Podium {
  if (!results) {
    return [];
  }
  if (results.teams) {
    return results.teams
      .filter((team) => team.rank <= PODIUM_RANK)
      .map(({ rank, nation }) => ({ rank, nation }));
  }
  return (results.athletes ?? []).flatMap(
    ({ rank, givenName, familyName, nation, status }) =>
      rank !== null && rank <= PODIUM_RANK && status === 'ranked'
        ? [{ rank, name: `${givenName} ${familyName}`, nation }]
        : [],
  );
}
