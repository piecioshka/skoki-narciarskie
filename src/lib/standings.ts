import rawCoaches from '../data/coaches.json';
import {
  coachesSchema,
  standingsSchema,
  teamsSchema,
  type Standings,
  type NationTeams,
} from './schema';

const standingsFiles = import.meta.glob('../data/standings/*.json', {
  eager: true,
  import: 'default',
});
const teamsFiles = import.meta.glob('../data/teams/*.json', {
  eager: true,
  import: 'default',
});

const allStandings: Standings[] = Object.values(standingsFiles)
  .map((raw) => standingsSchema.parse(raw))
  .sort((a, b) => b.season.localeCompare(a.season));

export function getStandings(seasonId: string): Standings | undefined {
  return allStandings.find((item) => item.season === seasonId);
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
export function getStandingsSeasons(): string[] {
  return allStandings.map((item) => item.season);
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
