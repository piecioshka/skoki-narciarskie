// The result pages of an event: one per training jump, one per qualification,
// and for a competition one per round and one for the whole of it. Pure data:
// the page adds the wording.
import type {
  Competition,
  CompetitionResults,
  ResultAthlete,
  ResultJump,
  ResultTeam,
  SeasonEvent,
  TrainingResults,
} from './schema';

export interface ResultRow {
  /** Null for an athlete without a place. */
  rank: number | null;
  status: ResultAthlete['status'];
  /** Absent for a team. */
  name?: string;
  nation: string;
  distances: number[];
  /** Team members with their jumps. */
  members: { name: string; distances: number[] }[];
  points: number;
  /** Details of the jump on a page about a single one. */
  jump?: Pick<ResultJump, 'judgePoints' | 'wind' | 'gate'>;
  /** Out after this page: no final round, or no start after a qualification. */
  out: boolean;
}

export interface ResultPage {
  /** Last part of the address, e.g. `indywidualny-2026-12-05-seria-1`. */
  slug: string;
  competition: Competition;
  /** Number of the training jump or the round; absent for full results. */
  round?: number;
  sourceUrl: string;
  rows: ResultRow[];
}

export interface ResultLookups {
  results: (fisRaceId: number | null) => CompetitionResults | undefined;
  training: (competition: Competition) => TrainingResults | undefined;
}

interface Jumper {
  givenName: string;
  familyName: string;
}

function fullName(person: Jumper): string {
  return `${person.givenName} ${person.familyName}`.trim();
}

function sum(values: number[]): number {
  return (
    Math.round(values.reduce((total, value) => total + value, 0) * 10) / 10
  );
}

/** Best place first, rows without a place last. */
function sortRows(rows: ResultRow[]): ResultRow[] {
  return rows.sort((a, b) =>
    a.rank === null || b.rank === null
      ? Number(a.rank === null) - Number(b.rank === null)
      : a.rank - b.rank,
  );
}

function roundsOf(people: { jumps: { round: number }[] }[]): number[] {
  return [
    ...new Set(people.flatMap(({ jumps }) => jumps.map(({ round }) => round))),
  ].sort((a, b) => a - b);
}

function trainingRows(training: TrainingResults, round: number): ResultRow[] {
  return sortRows(
    training.athletes.map((athlete) => {
      const jump = athlete.jumps.find((item) => item.round === round);

      return {
        rank: jump?.rank ?? null,
        status: jump ? 'ranked' : 'not-started',
        name: fullName(athlete),
        nation: athlete.nation,
        distances: jump ? [jump.distance] : [],
        members: [],
        points: jump?.points ?? 0,
        out: false,
      };
    }),
  );
}

function athleteRows(athletes: ResultAthlete[]): ResultRow[] {
  const single = roundsOf(athletes).length === 1;

  return sortRows(
    athletes.map((athlete) => {
      const [jump] = athlete.jumps;

      return {
        rank: athlete.rank,
        status: athlete.status,
        name: fullName(athlete),
        nation: athlete.nation,
        distances: athlete.jumps.map(({ distance }) => distance),
        members: [],
        points: athlete.total,
        ...(single && jump ? { jump } : {}),
        out: athlete.status === 'ranked' && !athlete.advanced,
      };
    }),
  );
}

function athleteRoundRows(
  athletes: ResultAthlete[],
  round: number,
): ResultRow[] {
  return sortRows(
    athletes.flatMap((athlete) => {
      const jump = athlete.jumps.find((item) => item.round === round);

      return jump
        ? [
            {
              rank: jump.rank ?? null,
              status: athlete.status,
              name: fullName(athlete),
              nation: athlete.nation,
              distances: [jump.distance],
              members: [],
              points: jump.points,
              jump,
              out: athlete.status === 'ranked' && !athlete.advanced,
            },
          ]
        : [];
    }),
  );
}

/** Results of the teams, in one round or in the whole competition. */
function teamRows(teams: ResultTeam[], round?: number): ResultRow[] {
  const rows = teams.flatMap((team): ResultRow[] => {
    const members = team.members.map((member) => ({
      name: fullName(member),
      jumps: member.jumps.filter(
        (jump) => round === undefined || jump.round === round,
      ),
    }));
    const jumps = members.flatMap((member) => member.jumps);

    return jumps.length === 0
      ? []
      : [
          {
            rank: team.rank,
            status: 'ranked',
            nation: team.nation,
            distances: [],
            members: members.map((member) => ({
              name: member.name,
              distances: member.jumps.map(({ distance }) => distance),
            })),
            points:
              round === undefined
                ? team.total
                : sum(jumps.map(({ points }) => points)),
            out: !team.advanced,
          },
        ];
  });

  // FIS gives a team no place in a single round.
  return sortRows(
    round === undefined
      ? rows
      : rows.map((row) => ({
          ...row,
          rank: 1 + rows.filter((other) => other.points > row.points).length,
        })),
  );
}

function pagesOf(
  competition: Competition,
  base: string,
  lookups: ResultLookups,
): ResultPage[] {
  const training = lookups.training(competition);

  if (competition.kind === 'training') {
    return training
      ? roundsOf(training.athletes).map((round) => ({
          slug: `${base}-${round}`,
          competition,
          round,
          sourceUrl: training.sourceUrl,
          rows: trainingRows(training, round),
        }))
      : [];
  }

  const results = lookups.results(competition.fisRaceId);

  if (!results) {
    return [];
  }

  const { athletes = [], teams = [], sourceUrl } = results;
  const isTeam = teams.length > 0;
  const rounds =
    competition.kind === 'qualification'
      ? []
      : roundsOf(isTeam ? teams.flatMap((team) => team.members) : athletes);

  return [
    ...rounds.map((round) => ({
      slug: `${base}-seria-${round}`,
      competition,
      round,
      sourceUrl,
      rows: isTeam ? teamRows(teams, round) : athleteRoundRows(athletes, round),
    })),
    {
      slug: base,
      competition,
      sourceUrl,
      rows: isTeam ? teamRows(teams) : athleteRows(athletes),
    },
  ];
}

/** Polish words for the kinds of competition, used in page addresses. */
const KIND_SLUGS: Record<Competition['kind'], string> = {
  training: 'trening',
  qualification: 'kwalifikacje',
  individual: 'indywidualny',
  team: 'druzynowy',
  'super-team': 'duety',
  'mixed-team': 'mieszany',
};

/** Every result page of an event, in the order of the program. */
export function buildResultPages(
  event: SeasonEvent,
  lookups: ResultLookups,
): ResultPage[] {
  const used = new Map<string, number>();

  return event.competitions.flatMap((competition) => {
    const name = `${KIND_SLUGS[competition.kind]}-${competition.date}`;
    const count = (used.get(name) ?? 0) + 1;

    used.set(name, count);
    // A postponed competition may share its day with another of its kind.
    return pagesOf(
      competition,
      count === 1 ? name : `${name}-nr-${count}`,
      lookups,
    );
  });
}
