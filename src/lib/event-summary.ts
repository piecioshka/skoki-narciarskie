// Everything the summary page of a finished event shows, worked out from the
// full results of its competitions. Pure data: the page adds the wording.
import { periodOf } from './cup-points';
import { toLooseKey, toPersonKey } from './people';
import { getAge } from './time';
import type {
  Competition,
  CompetitionResults,
  ResultAthlete,
  ResultJump,
  Season,
  SeasonEvent,
  StandingRow,
} from './schema';

export type ResultsLookup = (
  fisRaceId: number | null,
) => CompetitionResults | undefined;

const MAIN_KINDS: Competition['kind'][] = [
  'individual',
  'team',
  'super-team',
  'mixed-team',
];
/** Athletes this high in the overall standings are expected to score. */
const FAVOURITES = 10;
/** A place this good after the first round counts as a lost chance... */
const LEAD_RANK = 6;
/** ...when the final place is at least this many places lower. */
const DROP_PLACES = 8;
const TOP_LIST = 5;
/** Only the best thirty of a competition score World Cup points. */
export const SCORING_RANK = 30;

export interface CompetitionRef {
  fisRaceId: number;
  kind: Competition['kind'];
  date: string;
}

export interface PodiumPlace {
  rank: number;
  /** Athlete, or nothing for a team. */
  name?: string;
  nation: string;
  total: number;
  /** Distances of an athlete, or the members of a team. */
  distances: number[];
  members: string[];
}

export interface CompetitionSummary extends CompetitionRef {
  podium: PodiumPlace[];
  /** Points between the winner and the runner-up. */
  margin: number | null;
}

export interface HomeResult {
  name: string;
  rank: number | null;
  total: number;
  distances: number[];
  status: ResultAthlete['status'];
  advanced: boolean;
}

export interface HomeCompetition extends CompetitionRef {
  athletes: HomeResult[];
  /** Place of the national team in a team competition. */
  team?: { rank: number; total: number; members: string[] };
  /** Teams that jumped in the final round of a team competition, best first. */
  finalists?: { rank: number; nation: string; total: number }[];
}

export interface StandingChange {
  name?: string;
  nation: string;
  rank: number;
  /** Null when the row was not in the standings before the event. */
  previousRank: number | null;
  points: number;
  gained: number;
}

export type FlopKind =
  'disqualified' | 'not-qualified' | 'no-final-round' | 'dropped';

export interface Flop extends CompetitionRef {
  type: FlopKind;
  name: string;
  nation: string;
  /** Place in the overall standings before the event, for a favourite. */
  overallRank?: number;
  /** Final place, when there is one. */
  rank: number | null;
  /** Place after the first round, for a drop. */
  firstRoundRank?: number;
  /** Reason of a disqualification. */
  note?: string;
}

export interface NotedJump extends CompetitionRef {
  name: string;
  nation: string;
  round: number;
  distance: number;
  marks: number[];
  judgePoints: number;
}

export interface Climb extends CompetitionRef {
  name: string;
  nation: string;
  firstRoundRank: number;
  rank: number;
}

export interface AgedScorer extends CompetitionRef {
  name: string;
  nation: string;
  rank: number;
  birthDate: string;
  /** Full years on the day of the competition. */
  age: number;
}

export interface EventSummary {
  competitions: CompetitionSummary[];
  home: HomeCompetition[];
  nations: StandingChange[];
  cup: StandingChange[];
  flops: Flop[];
  bestMarks: NotedJump[];
  longestJumps: NotedJump[];
  /** Marks of 20.0 given by single judges. */
  perfectMarks: number;
  climbs: Climb[];
  /** Biggest losses of places in the final round. */
  drops: Climb[];
  youngest?: AgedScorer;
  oldest?: AgedScorer;
  disqualified: Flop[];
}

interface Entry {
  competition: Competition;
  ref: CompetitionRef;
  results: CompetitionResults;
}

function fullName(person: { givenName: string; familyName: string }): string {
  return `${person.givenName} ${person.familyName}`;
}

function personKey(name: string): string {
  return toLooseKey(toPersonKey(name));
}

function entriesOf(event: SeasonEvent, lookup: ResultsLookup): Entry[] {
  return event.competitions.flatMap((competition) => {
    const results = lookup(competition.fisRaceId);

    return results
      ? [
          {
            competition,
            results,
            ref: {
              fisRaceId: results.fisRaceId,
              kind: competition.kind,
              date: competition.date,
            },
          },
        ]
      : [];
  });
}

/**
 * True when every competition of the event that was held has its results:
 * only then the summary tells the whole story.
 */
export function hasEventSummary(
  event: SeasonEvent,
  lookup: ResultsLookup,
): boolean {
  const main = event.competitions.filter(
    (competition) =>
      MAIN_KINDS.includes(competition.kind) &&
      competition.status !== 'cancelled',
  );

  return (
    main.length > 0 &&
    main.every((competition) => lookup(competition.fisRaceId) !== undefined)
  );
}

function summarize(entry: Entry): CompetitionSummary {
  const athletes = entry.results.athletes ?? [];
  const teams = entry.results.teams ?? [];
  const podium: PodiumPlace[] = [
    ...athletes
      .filter((athlete) => athlete.rank !== null && athlete.rank <= 3)
      .map((athlete) => ({
        rank: athlete.rank ?? 0,
        name: fullName(athlete),
        nation: athlete.nation,
        total: athlete.total,
        distances: athlete.jumps.map((jump) => jump.distance),
        members: [],
      })),
    ...teams
      .filter((team) => team.rank <= 3)
      .map((team) => ({
        rank: team.rank,
        nation: team.nation,
        total: team.total,
        distances: [],
        members: team.members.map(fullName),
      })),
  ];
  const [first, second] = podium;

  return {
    ...entry.ref,
    podium,
    margin:
      first && second
        ? Math.round((first.total - second.total) * 10) / 10
        : null,
  };
}

function homeOf(entry: Entry, nation: string): HomeCompetition | undefined {
  const athletes = (entry.results.athletes ?? [])
    .filter((athlete) => athlete.nation === nation)
    .map((athlete) => ({
      name: fullName(athlete),
      rank: athlete.rank,
      total: athlete.total,
      distances: athlete.jumps.map((jump) => jump.distance),
      status: athlete.status,
      advanced: athlete.advanced,
    }));
  const teams = entry.results.teams ?? [];
  const team = teams.find((item) => item.nation === nation);

  return athletes.length > 0 || team
    ? {
        ...entry.ref,
        athletes,
        ...(team
          ? {
              team: {
                rank: team.rank,
                total: team.total,
                members: team.members.map(fullName),
              },
              finalists: teams
                .filter((item) => item.advanced)
                .map(({ rank, nation: code, total }) => ({
                  rank,
                  nation: code,
                  total,
                })),
            }
          : {}),
      }
    : undefined;
}

type StandingKey = 'cupStanding' | 'nationsStanding';

/** The standing printed after the last competition of the list that has one. */
function lastStanding(
  competitions: Competition[],
  lookup: ResultsLookup,
  key: StandingKey,
): StandingRow[] | undefined {
  for (const competition of [...competitions].reverse()) {
    const rows = lookup(competition.fisRaceId)?.[key];

    if (rows && rows.length > 0) {
      return rows;
    }
  }
  return undefined;
}

function rowKey(row: StandingRow): string {
  return row.name ? personKey(row.name) : row.nation;
}

function standingChanges(
  season: Season,
  event: SeasonEvent,
  lookup: ResultsLookup,
  key: StandingKey,
): { changes: StandingChange[]; before: StandingRow[] | undefined } {
  const index = season.events.indexOf(event);
  const period = periodOf(event.competitions[0]?.date ?? '');
  const earlier = season.events
    .slice(0, Math.max(index, 0))
    .flatMap((item) => item.competitions)
    .filter(({ date }) => periodOf(date) === period);
  const before = lastStanding(earlier, lookup, key);
  const after = lastStanding(event.competitions, lookup, key) ?? [];
  const previous = new Map((before ?? []).map((row) => [rowKey(row), row]));

  return {
    before,
    changes: after.map((row) => {
      const old = previous.get(rowKey(row));

      return {
        ...(row.name ? { name: row.name } : {}),
        nation: row.nation,
        rank: row.rank,
        previousRank: old?.rank ?? null,
        points: row.points,
        gained: row.points - (old?.points ?? 0),
      };
    }),
  };
}

/**
 * The reason alone, without the card, the round and the rule number. The World
 * Cup repeats the rule before the reason ("YC SCE C 4.4.1 (+15mm) SCE C 4.4.1 -
 * Suit size"), the Continental Cup does not ("YC 1st round: Suit size +10 mm |
 * SCE C 4.4.1").
 */
export function reasonOf(note: string): string {
  const repeated = /SCE (?:C )?([\d.]+).*SCE (?:C )?\1 - (?<reason>.+)$/.exec(
    note,
  )?.groups?.['reason'];

  return (
    repeated?.split(' - ').at(-1) ??
    note
      .replace(/^[YR]C /, '')
      .replace(/^\w+ round: /, '')
      .replace(/^SCE (C )?[\d.]+ - /, '')
      .replace(/ \| SCE (C )?[\d.]+$/, '')
  );
}

function flopsOf(entry: Entry, favourites: Map<string, number>): Flop[] {
  const isQualification = entry.competition.kind === 'qualification';

  return (entry.results.athletes ?? []).flatMap((athlete): Flop[] => {
    const name = fullName(athlete);
    const overallRank = favourites.get(personKey(name));
    const base = {
      ...entry.ref,
      name,
      nation: athlete.nation,
      rank: athlete.rank,
      ...(overallRank === undefined ? {} : { overallRank }),
    };
    const firstRoundRank = athlete.jumps[0]?.rank;

    if (athlete.status === 'disqualified') {
      const reason = athlete.note && reasonOf(athlete.note);

      return [
        { ...base, type: 'disqualified', ...(reason ? { note: reason } : {}) },
      ];
    }
    if (overallRank !== undefined && !athlete.advanced) {
      return [
        { ...base, type: isQualification ? 'not-qualified' : 'no-final-round' },
      ];
    }
    if (
      !isQualification &&
      athlete.rank !== null &&
      firstRoundRank !== undefined &&
      firstRoundRank <= LEAD_RANK &&
      athlete.rank - firstRoundRank >= DROP_PLACES
    ) {
      return [{ ...base, type: 'dropped', firstRoundRank }];
    }
    return [];
  });
}

interface Jumper {
  name: string;
  nation: string;
  jumps: ResultJump[];
}

function jumpersOf(entry: Entry): Jumper[] {
  return [
    ...(entry.results.athletes ?? []).map((athlete) => ({
      name: fullName(athlete),
      nation: athlete.nation,
      jumps: athlete.jumps,
    })),
    ...(entry.results.teams ?? []).flatMap((team) =>
      team.members.map((member) => ({
        name: fullName(member),
        nation: team.nation,
        jumps: member.jumps,
      })),
    ),
  ];
}

function notedJumps(entries: Entry[]): NotedJump[] {
  return entries.flatMap((entry) =>
    jumpersOf(entry).flatMap((jumper) =>
      jumper.jumps.map((jump) => ({
        ...entry.ref,
        name: jumper.name,
        nation: jumper.nation,
        round: jump.round,
        distance: jump.distance,
        marks: jump.marks,
        judgePoints: jump.judgePoints,
      })),
    ),
  );
}

/**
 * Positions of the two marks that do not count: the highest and the lowest
 * of the five. Among equal marks the first one is dropped.
 */
export function droppedMarks(marks: readonly number[]): number[] {
  const highest = marks.indexOf(Math.max(...marks));
  const lowest = marks.findIndex(
    (mark, index) => index !== highest && mark === Math.min(...marks),
  );

  return marks.length < 3 ? [] : [highest, lowest];
}

function scorersOf(entries: Entry[]): AgedScorer[] {
  return entries.flatMap((entry) =>
    (entry.results.athletes ?? []).flatMap((athlete) =>
      athlete.rank !== null &&
      athlete.rank <= SCORING_RANK &&
      athlete.birthDate !== undefined
        ? [
            {
              ...entry.ref,
              name: fullName(athlete),
              nation: athlete.nation,
              rank: athlete.rank,
              birthDate: athlete.birthDate,
              age: getAge(athlete.birthDate, entry.competition.date),
            },
          ]
        : [],
    ),
  );
}

/**
 * Athletes of the final round by the places gained (or lost) against the
 * first round, the biggest change first.
 */
function movesOf(entries: Entry[], direction: 'up' | 'down'): Climb[] {
  const sign = direction === 'up' ? 1 : -1;
  const gain = (item: Climb): number =>
    sign * (item.firstRoundRank - item.rank);

  return entries
    .flatMap((entry) =>
      (entry.results.athletes ?? []).flatMap((athlete) => {
        const firstRoundRank = athlete.jumps[0]?.rank;

        return athlete.rank !== null &&
          athlete.jumps.length > 1 &&
          firstRoundRank !== undefined
          ? [
              {
                ...entry.ref,
                name: fullName(athlete),
                nation: athlete.nation,
                firstRoundRank,
                rank: athlete.rank,
              },
            ]
          : [];
      }),
    )
    .filter((item) => gain(item) > 0)
    .sort((a, b) => gain(b) - gain(a))
    .slice(0, TOP_LIST);
}

export interface SummaryOptions {
  /** Nation whose results get their own section. */
  homeNation: string;
  /**
   * Overall standings to name the favourites by before the first event of a
   * season: the final table of the season before.
   */
  fallbackStanding?: StandingRow[];
}

export function buildEventSummary(
  season: Season,
  event: SeasonEvent,
  lookup: ResultsLookup,
  options: SummaryOptions,
): EventSummary {
  const entries = entriesOf(event, lookup);
  const main = entries.filter((entry) =>
    MAIN_KINDS.includes(entry.competition.kind),
  );
  const nations = standingChanges(season, event, lookup, 'nationsStanding');
  const cup = standingChanges(season, event, lookup, 'cupStanding');
  const favourites = new Map(
    (cup.before ?? options.fallbackStanding ?? [])
      .filter((row) => row.rank <= FAVOURITES && row.name)
      .map((row) => [personKey(row.name ?? ''), row.rank]),
  );
  const flops = entries.flatMap((entry) => flopsOf(entry, favourites));
  const jumps = notedJumps(main);
  // The oldest scorer is the one born first, whatever the competition day.
  const byBirth = scorersOf(main).sort((a, b) =>
    a.birthDate.localeCompare(b.birthDate),
  );
  const oldest = byBirth[0];
  const youngest = byBirth.at(-1);

  return {
    competitions: main.map(summarize),
    home: entries.flatMap((entry) => {
      const home = homeOf(entry, options.homeNation);

      return home ? [home] : [];
    }),
    nations: nations.changes,
    cup: cup.changes,
    flops: flops
      .filter((flop) => flop.type !== 'disqualified')
      .sort(
        (a, b) =>
          (a.overallRank ?? FAVOURITES + 1) - (b.overallRank ?? FAVOURITES + 1),
      ),
    disqualified: flops.filter((flop) => flop.type === 'disqualified'),
    bestMarks: [...jumps]
      .sort((a, b) => b.judgePoints - a.judgePoints || b.distance - a.distance)
      .slice(0, TOP_LIST),
    longestJumps: [...jumps]
      .sort((a, b) => b.distance - a.distance)
      .slice(0, TOP_LIST),
    perfectMarks: jumps
      .flatMap((jump) => jump.marks)
      .filter((mark) => mark === 20).length,
    climbs: movesOf(main, 'up'),
    drops: movesOf(main, 'down'),
    ...(youngest ? { youngest } : {}),
    ...(oldest ? { oldest } : {}),
  };
}
