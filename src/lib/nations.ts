import { getCareer } from './careers';
import { toPersonKey } from './people';
import type { CompetitionKind, Cup } from './schema';
import { getSeasons } from './seasons';
import { getStandings, getStandingsSeasons } from './standings';
import { getBuildNow } from './timing';
import { getTournaments } from './tournaments';

export interface AthleteSummary {
  name: string;
  fisCompetitorId: number;
  seasons: number;
  firstSeason: string;
  lastSeason: string;
  /** Points of the cup summed over every season in the standings data. */
  points: number;
  bestRank: number;
  /** Overall titles of the cup, without the running season. */
  titles: number;
  /** Top-three finishes in the overall standings. */
  overallPodiums: number;
  tournamentWins: string[];
  /** Career wins and podiums in individual World Cup competitions. */
  wins: number;
  podiums: number;
}

export interface TeamResult {
  seasonId: string;
  eventSlug: string;
  city: string;
  date: string;
  kind: CompetitionKind;
  rank: number;
}

export interface SeasonSquad {
  seasonId: string;
  athletes: {
    name: string;
    fisCompetitorId: number;
    rank: number;
    points: number;
  }[];
}

export interface NationSummary {
  nation: string;
  /** Athletes with points of the cup in each season, newest season first. */
  squads: SeasonSquad[];
  points: number;
  titles: number;
  athletes: AthleteSummary[];
  teamResults: TeamResult[];
}

const TEAM_KINDS: CompetitionKind[] = ['team', 'super-team', 'mixed-team'];

/** The newest season while it lasts: its leader has not won anything yet. */
function getRunningSeason(cup: Cup): string | undefined {
  const [season] = getSeasons(cup);
  const today = getBuildNow().toISOString().slice(0, 10);

  return season?.events.some((event) =>
    event.competitions.some((competition) => competition.date >= today),
  )
    ? season.id
    : undefined;
}

function collectAthletes(cup: Cup): Map<string, Map<number, AthleteSummary>> {
  const nations = new Map<string, Map<number, AthleteSummary>>();

  const running = getRunningSeason(cup);

  // Oldest season first, so `firstSeason` and the latest spelling of a name
  // fall out of the iteration order.
  for (const seasonId of [...getStandingsSeasons(cup)].reverse()) {
    for (const row of getStandings(seasonId, cup)?.rows ?? []) {
      const athletes =
        nations.get(row.nation) ?? new Map<number, AthleteSummary>();
      const known = athletes.get(row.fisCompetitorId);

      nations.set(row.nation, athletes);
      athletes.set(row.fisCompetitorId, {
        name: `${row.givenName} ${row.familyName}`,
        fisCompetitorId: row.fisCompetitorId,
        seasons: (known?.seasons ?? 0) + 1,
        firstSeason: known?.firstSeason ?? seasonId,
        lastSeason: seasonId,
        points: (known?.points ?? 0) + row.points,
        bestRank: Math.min(known?.bestRank ?? row.rank, row.rank),
        titles:
          (known?.titles ?? 0) +
          (row.rank === 1 && seasonId !== running ? 1 : 0),
        overallPodiums: (known?.overallPodiums ?? 0) + (row.rank <= 3 ? 1 : 0),
        tournamentWins: known?.tournamentWins ?? [],
        wins: known?.wins ?? 0,
        podiums: known?.podiums ?? 0,
      });
    }
  }
  return nations;
}

function addTournamentWins(athletes: AthleteSummary[]): void {
  const byKey = new Map(athletes.map((item) => [toPersonKey(item.name), item]));

  for (const tournament of getTournaments()) {
    for (const winner of tournament.winners) {
      for (const place of [winner.podium[0], winner.coWinner]) {
        const athlete = place?.name
          ? byKey.get(toPersonKey(place.name))
          : undefined;

        athlete?.tournamentWins.push(`${tournament.name} ${winner.edition}`);
      }
    }
  }
}

/**
 * Career wins and podiums in individual World Cup competitions, as counted by
 * FIS (src/data/careers.json, refreshed by `npm run careers`).
 */
function addCompetitionResults(athletes: AthleteSummary[]): void {
  for (const athlete of athletes) {
    const career = getCareer(athlete.fisCompetitorId);

    if (career) {
      athlete.wins = career.wins;
      athlete.podiums = career.wins + career.second + career.third;
    }
  }
}

function collectSquads(nation: string, cup: Cup): SeasonSquad[] {
  return getStandingsSeasons(cup).flatMap((seasonId) => {
    const athletes = (getStandings(seasonId, cup)?.rows ?? [])
      .filter((row) => row.nation === nation)
      .map((row) => ({
        name: `${row.givenName} ${row.familyName}`,
        fisCompetitorId: row.fisCompetitorId,
        rank: row.rank,
        points: row.points,
      }));

    return athletes.length > 0 ? [{ seasonId, athletes }] : [];
  });
}

function collectTeamResults(nation: string, cup: Cup): TeamResult[] {
  return getSeasons(cup).flatMap((season) =>
    season.events.flatMap((event) =>
      event.competitions
        .filter((competition) => TEAM_KINDS.includes(competition.kind))
        .flatMap((competition) =>
          competition.results
            .filter((place) => place.nation === nation)
            .map((place) => ({
              seasonId: season.id,
              eventSlug: event.slug,
              city: event.city,
              date: competition.date,
              kind: competition.kind,
              rank: place.rank,
            })),
        ),
    ),
  );
}

const cache = new Map<Cup, NationSummary[]>();

/** Every nation with at least one athlete in the standings, best first. */
export function getNations(cup: Cup = 'world-cup'): NationSummary[] {
  const cached = cache.get(cup);

  if (cached) {
    return cached;
  }

  const all = [...collectAthletes(cup)].map(([nation, byId]) => {
    const athletes = [...byId.values()];

    // Tournaments and the career podiums of FIS belong to the World Cup.
    if (cup === 'world-cup') {
      addTournamentWins(athletes);
      addCompetitionResults(athletes);
    }
    athletes.sort((a, b) => b.points - a.points);
    return {
      nation,
      points: athletes.reduce((sum, item) => sum + item.points, 0),
      titles: athletes.reduce((sum, item) => sum + item.titles, 0),
      athletes,
      squads: collectSquads(nation, cup),
      teamResults: collectTeamResults(nation, cup).sort((a, b) =>
        b.date.localeCompare(a.date),
      ),
    };
  });

  all.sort((a, b) => b.points - a.points);
  cache.set(cup, all);
  return all;
}

export const CONTINENTS = ['europe', 'asia', 'north-america'] as const;
export type Continent = (typeof CONTINENTS)[number];

// Nations outside Europe; every other FIS nation in the data is European
// (Turkey and Georgia compete in European structures).
const NON_EUROPEAN: Record<string, Continent> = {
  CAN: 'north-america',
  USA: 'north-america',
  CHN: 'asia',
  JPN: 'asia',
  KAZ: 'asia',
  KGZ: 'asia',
  KOR: 'asia',
};

export function getContinent(nation: string): Continent {
  return NON_EUROPEAN[nation] ?? 'europe';
}
