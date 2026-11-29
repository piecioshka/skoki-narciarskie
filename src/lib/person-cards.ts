// Data of the card shown when the pointer rests on a person: country, birth
// date, club and achievements, gathered from every data file that names
// people. Built once per language at build time; the browser only renders it.
import { t, type Lang } from '../i18n';
import { getCareer } from './careers';
import { formatThousands } from './hills';
import { getNationFlag, getNationName } from './links';
import { getNations, type AthleteSummary } from './nations';
import { getKnownBirthDate, toLooseKey, toPersonKey } from './people';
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

// One person under every spelling of the name found in the data.
interface Draft {
  /** Spelling by exact person key. */
  names: Map<string, string>;
  nation?: string | undefined;
  fisCompetitorId?: number | undefined;
  summary?: AthleteSummary | undefined;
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

function nationLabel(lang: Lang, nation: string): string {
  return `${getNationFlag(nation)} ${getNationName(lang, nation)}`.trim();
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

/** Athletes named in competition results and on the Polish start lists. */
function addCompetitionAthletes(drafts: Drafts): void {
  for (const season of getSeasons()) {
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

function addCoaches(drafts: Drafts, lang: Lang): void {
  const label = t(lang).staffRoles['head-coach'];

  for (const [nation, tenures] of Object.entries(getCoachTenures())) {
    for (const tenure of tenures) {
      draftOf(drafts, tenure.name).facts.push({
        label,
        value: `${nationLabel(lang, nation)} (${seasonRange(tenure.from, tenure.to)})`,
      });
    }
  }
}

function addTeams(drafts: Drafts, lang: Lang): void {
  const dict = t(lang);
  const headCoach = dict.staffRoles['head-coach'];

  for (const { nation, squads } of getAllTeams()) {
    for (const team of squads.teams) {
      for (const athlete of team.athletes) {
        draftOf(drafts, athlete.name).nation ??= nation;
      }
      for (const member of team.staff) {
        const draft = draftOf(drafts, member.name);
        const label = dict.staffRoles[member.role];
        const country = nationLabel(lang, nation);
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

function careerFacts(summary: AthleteSummary, lang: Lang): PersonFact[] {
  const dict = t(lang);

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
    {
      label: dict.worldCupSeasons,
      value: `${summary.seasons} (${seasonRange(summary.firstSeason, summary.lastSeason)})`,
    },
    { label: dict.worldCupPoints, value: formatThousands(summary.points) },
  ];
}

function toCard(draft: Draft, name: string, lang: Lang): PersonCard {
  const career =
    draft.fisCompetitorId === undefined
      ? undefined
      : getCareer(draft.fisCompetitorId);
  // FIS gives most athletes only a birth year; a full date wins.
  const fisDate = career?.birthDate;
  const birthDate =
    fisDate && fisDate.length > 4
      ? fisDate
      : (getKnownBirthDate(name) ?? fisDate);
  const trophies = draft.summary?.tournamentWins.length
    ? draft.summary.tournamentWins
    : draft.tournamentWins;

  return {
    name,
    ...(draft.nation ? { nation: draft.nation } : {}),
    ...(birthDate ? { birthDate } : {}),
    ...(career?.club ? { club: career.club } : {}),
    facts: [
      ...(draft.summary ? careerFacts(draft.summary, lang) : []),
      ...(trophies.length > 0
        ? [{ label: t(lang).trophies, value: trophies.join(', ') }]
        : []),
      ...draft.facts,
    ],
  };
}

/** A card for every person named anywhere in the data, by person key. */
export function buildPersonCards(lang: Lang): Map<string, PersonCard> {
  const drafts: Drafts = new Map();

  addStandingsAthletes(drafts);
  addCompetitionAthletes(drafts);
  addTournamentPeople(drafts);
  addCoaches(drafts, lang);
  addTeams(drafts, lang);
  return new Map(
    [...drafts.values()].flatMap((draft) =>
      [...draft.names].map(([key, name]): [string, PersonCard] => [
        key,
        toCard(draft, name, lang),
      ]),
    ),
  );
}
