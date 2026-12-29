import { competitionResultsSchema, type CompetitionResults } from './schema';

// Full results of both cups, one file per competition, written by `npm run results`.
const files = import.meta.glob(
  ['../data/results/*/*.json', '../data/continental/results/*/*.json'],
  { eager: true, import: 'default' },
);

const byRaceId = new Map(
  Object.values(files).map((raw) => {
    const results = competitionResultsSchema.parse(raw);

    return [results.fisRaceId, results];
  }),
);

/** Full results of a competition, when its result PDF has been read. */
export function getResults(
  fisRaceId: number | null,
): CompetitionResults | undefined {
  return fisRaceId === null ? undefined : byRaceId.get(fisRaceId);
}
