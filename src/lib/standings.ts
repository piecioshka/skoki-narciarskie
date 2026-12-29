import rawCoaches from '../data/coaches.json';
import {
  coachesSchema,
  standingsSchema,
  teamsSchema,
  type Cup,
  type Standings,
  type NationTeams,
} from './schema';

const standingsFiles = import.meta.glob('../data/standings/*.json', {
  eager: true,
  import: 'default',
});
const continentalFiles = import.meta.glob(
  '../data/continental/standings/*.json',
  { eager: true, import: 'default' },
);
const teamsFiles = import.meta.glob('../data/teams/*.json', {
  eager: true,
  import: 'default',
});

function parseFiles(files: Record<string, unknown>): Standings[] {
  return Object.values(files)
    .map((raw) => standingsSchema.parse(raw))
    .sort((a, b) => b.season.localeCompare(a.season));
}

const allStandings: Record<Cup, Standings[]> = {
  'world-cup': parseFiles(standingsFiles),
  'continental-cup': parseFiles(continentalFiles),
};

export function getStandings(
  seasonId: string,
  cup: Cup = 'world-cup',
): Standings | undefined {
  return allStandings[cup].find((item) => item.season === seasonId);
}

const allTeams = Object.values(teamsFiles).map((raw) => teamsSchema.parse(raw));

/** Squads of every nation in every season the data has. */
export function getAllTeams(): { nation: string; squads: NationTeams }[] {
  return allTeams.flatMap((file) =>
    Object.entries(file.nations).map(([nation, squads]) => ({
      nation,
      squads: { ...squads, season: file.season },
    })),
  );
}

/** Squads of one nation for a season, if they are in the data. */
export function getTeams(
  seasonId: string,
  nation: string,
): NationTeams | undefined {
  const file = allTeams.find((item) => item.season === seasonId);
  const squads = file?.nations[nation];

  return squads ? { ...squads, season: seasonId } : undefined;
}

/** Seasons that have a standings file, newest first. */
export function getStandingsSeasons(cup: Cup = 'world-cup'): string[] {
  return allStandings[cup].map((item) => item.season);
}

const coaches = coachesSchema.parse(rawCoaches);

/** Tenures of the head coaches, keyed by FIS nation code. */
export function getCoachTenures(): typeof coaches {
  return coaches;
}

/** Head coach of a nation in a season, when the data knows it. */
export function getHeadCoach(
  nation: string,
  seasonId: string,
): { name: string; sourceUrl: string } | undefined {
  return (coaches[nation] ?? []).find(
    (tenure) => tenure.from <= seasonId && seasonId <= tenure.to,
  );
}
