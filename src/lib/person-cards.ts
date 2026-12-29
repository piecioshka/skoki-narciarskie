// Data of the card shown when the pointer rests on a person: country, birth
// date, club and achievements, gathered from every data file that names
// people. Built once per language at build time; the browser only renders it.
import { dict } from '../i18n';
import { getCareer } from './careers';
import { CUPS } from './cups';
import { formatThousands } from './hills';
import { getNationFlag, getNationName } from './links';
import { getNations, type AthleteSummary } from './nations';
import { getBirthDate, toLooseKey, toPersonKey } from './people';
import type { StandingsRow } from './schema';
import { getSeasons } from './seasons';
import {
  getAllTeams,
  getCoachTenures,
  getStandings,
  getStandingsSeasons,
} from './standings';
import { getTournaments } from './tournaments';

export interface PersonFact {
  label: string;
  value: string;
}

export interface PersonCard {
  name: string;
  /** FIS nation code the person competes or competed for. */
  nation?: string;
  /** ISO date, or only the year. */
  birthDate?: string;
  club?: string;
  facts: PersonFact[];
}

/** What an athlete reached in the overall standings of the Continental Cup. */
interface ContinentalSummary {
  /** The latest one. */
  nation: string;
  bestRank: number;
  points: number;
}

// One person under every spelling of the name found in the data.
interface Draft {
  /** Spelling by exact person key. */
  names: Map<string, string>;
  nation?: string | undefined;
  fisCompetitorId?: number | undefined;
  summary?: AthleteSummary | undefined;
  continental?: ContinentalSummary | undefined;
  tournamentWins: string[];
  facts: PersonFact[];
}

type Drafts = Map<string, Draft>;

function draftOf(drafts: Drafts, name: string): Draft {
  const key = toPersonKey(name);
  const looseKey = toLooseKey(key);
  const draft = drafts.get(looseKey) ?? {
    names: new Map(),
    tournamentWins: [],
    facts: [],
  };

  drafts.set(looseKey, draft);
  // FIS writes names in plain ASCII; a spelling with diacritics wins.
  if (!draft.names.has(key) || /[^ -~]/.test(name)) {
    draft.names.set(key, name);
  }
  return draft;
}

function nationLabel(nation: string): string {
  return `${getNationFlag(nation)} ${getNationName(nation)}`.trim();
}

/** "2015-2016" as "2015/16": the card is narrow. */
function shortSeason(id: string): string {
  return `${id.slice(0, 4)}/${id.slice(7)}`;
}

function seasonRange(from: string, to: string): string {
  return from === to
    ? shortSeason(from)
    : `${shortSeason(from)} - ${shortSeason(to)}`;
}

/** Athletes of the standings, under every spelling FIS used over the years. */
function addStandingsAthletes(drafts: Drafts): void {
  const summaries = new Map<number, { nation: string; item: AthleteSummary }>();

  for (const nation of getNations()) {
    for (const item of nation.athletes) {
      summaries.set(item.fisCompetitorId, { nation: nation.nation, item });
    }
  }
  for (const seasonId of getStandingsSeasons()) {
    for (const row of getStandings(seasonId)?.rows ?? []) {
      const draft = draftOf(drafts, `${row.givenName} ${row.familyName}`);
      const known = summaries.get(row.fisCompetitorId);

      draft.fisCompetitorId ??= row.fisCompetitorId;
      draft.nation ??= known?.nation ?? row.nation;
      draft.summary ??= known?.item;
    }
  }
}

function summarizeContinentalCup(): Map<number, ContinentalSummary> {
  const summaries = new Map<number, ContinentalSummary>();

  for (const seasonId of getStandingsSeasons('continental-cup')) {
    for (const row of getStandings(seasonId, 'continental-cup')?.rows ?? []) {
      const known = summaries.get(row.fisCompetitorId);

      summaries.set(row.fisCompetitorId, {
        // Newest season first, so the first row met has the latest nation.
        nation: known?.nation ?? row.nation,
        bestRank: Math.min(known?.bestRank ?? row.rank, row.rank),
        points: (known?.points ?? 0) + row.points,
      });
    }
  }
  return summaries;
}

/** FIS ids of one person: an athlete who changed nations may have two. */
function groupIdsByPerson(rows: StandingsRow[]): Map<number, Set<number>> {
  const idsByName = new Map<string, Set<number>>();
  const groups = new Map<number, Set<number>>();

  for (const row of rows) {
    const id = row.fisCompetitorId;
    const name = toLooseKey(toPersonKey(`${row.givenName} ${row.familyName}`));
    const merged = new Set([
      id,
      ...(idsByName.get(name) ?? []),
      ...(groups.get(id) ?? []),
    ]);

    idsByName.set(name, merged);
    for (const member of merged) {
      groups.set(member, merged);
    }
  }
  return groups;
}

/** Runs after the World Cup, whose nation and FIS id take precedence. */
function addContinentalAthletes(drafts: Drafts): void {
  const summaries = summarizeContinentalCup();
  const rows = getStandingsSeasons('continental-cup').flatMap(
    (seasonId) => getStandings(seasonId, 'continental-cup')?.rows ?? [],
  );
  const groups = groupIdsByPerson(rows);

  for (const row of rows) {
    const draft = draftOf(drafts, `${row.givenName} ${row.familyName}`);
    const own = [...(groups.get(row.fisCompetitorId) ?? [])].flatMap(
      (id) => summaries.get(id) ?? [],
    );

    draft.fisCompetitorId ??= row.fisCompetitorId;
    draft.continental ??= {
      nation: summaries.get(row.fisCompetitorId)?.nation ?? row.nation,
      bestRank: Math.min(...own.map((item) => item.bestRank)),
      points: own.reduce((sum, item) => sum + item.points, 0),
    };
    draft.nation ??= draft.continental.nation;
  }
}

/** Athletes named in competition results and on the Polish start lists. */
function addCompetitionAthletes(drafts: Drafts): void {
  for (const season of CUPS.flatMap((cup) => getSeasons(cup))) {
    for (const event of season.events) {
      for (const competition of event.competitions) {
        for (const place of competition.results) {
          if (place.name) {
            const draft = draftOf(drafts, place.name);

            draft.nation ??= place.nation;
            draft.fisCompetitorId ??= place.fisCompetitorId;
          }
        }
        for (const athlete of competition.polishAthletes) {
          const draft = draftOf(drafts, athlete.name);

          draft.nation ??= 'POL';
          draft.fisCompetitorId ??= athlete.fisCompetitorId;
        }
      }
    }
  }
}

function addTournamentPeople(drafts: Drafts): void {
  for (const tournament of getTournaments()) {
    for (const winner of tournament.winners) {
      const winners = [winner.podium[0], winner.coWinner];

      for (const place of [...winner.podium, winner.coWinner]) {
        if (place?.name) {
          const draft = draftOf(drafts, place.name);

          draft.nation ??= place.nation;
          if (winners.includes(place)) {
            draft.tournamentWins.push(`${tournament.name} ${winner.edition}`);
          }
        }
      }
    }
  }
}

function addCoaches(drafts: Drafts): void {
  const label = dict.staffRoles['head-coach'];

  for (const [nation, tenures] of Object.entries(getCoachTenures())) {
    for (const tenure of tenures) {
      draftOf(drafts, tenure.name).facts.push({
        label,
        value: `${nationLabel(nation)} (${seasonRange(tenure.from, tenure.to)})`,
      });
    }
  }
}

function addTeams(drafts: Drafts): void {
  const headCoach = dict.staffRoles['head-coach'];

  for (const { nation, squads } of getAllTeams()) {
    for (const team of squads.teams) {
      for (const athlete of team.athletes) {
        draftOf(drafts, athlete.name).nation ??= nation;
      }
      for (const member of team.staff) {
        const draft = draftOf(drafts, member.name);
        const label = dict.staffRoles[member.role];
        const country = nationLabel(nation);
        // A head coach already has the tenure from the coaches data.
        const known = draft.facts.some(
          (fact) =>
            fact.label === label &&
            (label !== headCoach || fact.value.startsWith(country)),
        );

        if (!known) {
          draft.facts.push({ label, value: country });
        }
      }
    }
  }
}

function careerFacts(summary: AthleteSummary): PersonFact[] {
  return [
    ...(summary.titles > 0
      ? [{ label: dict.crystalGlobes, value: String(summary.titles) }]
      : []),
    ...(summary.podiums > 0
      ? [
          {
            label: dict.competitionWins,
            value: `${summary.wins} / ${summary.podiums}`,
          },
        ]
      : []),
    { label: dict.bestOverallRank, value: String(summary.bestRank) },
    { label: dict.worldCupPoints, value: formatThousands(summary.points) },
  ];
}

function continentalFacts(summary: ContinentalSummary): PersonFact[] {
  return [
    { label: dict.bestContinentalRank, value: String(summary.bestRank) },
    {
      label: dict.continentalCupPoints,
      value: formatThousands(summary.points),
    },
  ];
}

function toCard(draft: Draft, name: string): PersonCard {
  const career =
    draft.fisCompetitorId === undefined
      ? undefined
      : getCareer(draft.fisCompetitorId);
  const birthDate = getBirthDate(name, draft.fisCompetitorId);
  const trophies = draft.summary?.tournamentWins.length
    ? draft.summary.tournamentWins
    : draft.tournamentWins;

  return {
    name,
    ...(draft.nation ? { nation: draft.nation } : {}),
    ...(birthDate ? { birthDate } : {}),
    ...(career?.club ? { club: career.club } : {}),
    facts: [
      ...(draft.summary ? careerFacts(draft.summary) : []),
      ...(draft.continental ? continentalFacts(draft.continental) : []),
      ...(trophies.length > 0
        ? [{ label: `🏆 ${dict.trophies}`, value: trophies.join(', ') }]
        : []),
      ...draft.facts,
    ],
  };
}

/** A card for every person named anywhere in the data, by person key. */
export function buildPersonCards(): Map<string, PersonCard> {
  const drafts: Drafts = new Map();

  addStandingsAthletes(drafts);
  addContinentalAthletes(drafts);
  addCompetitionAthletes(drafts);
  addTournamentPeople(drafts);
  addCoaches(drafts);
  addTeams(drafts);
  return new Map(
    [...drafts.values()].flatMap((draft) =>
      [...draft.names].map(([key, name]): [string, PersonCard] => [
        key,
        toCard(draft, name),
      ]),
    ),
  );
}
