import type { FlopKind } from '../lib/event-summary';
import type { Lang } from './index';

interface SummaryText {
  button: string;
  /** The same button on a schedule row, next to the event name. */
  shortButton: string;
  title: (event: string) => string;
  lead: (event: string) => string;
  backToEvent: string;
  winners: string;
  margin: (points: string) => string;
  home: string;
  place: string;
  distances: string;
  total: string;
  noAdvance: string;
  outsideScoring: string;
  disqualifiedShort: string;
  notStartedShort: string;
  teamPlace: (rank: number) => string;
  cup: string;
  cupNote: string;
  nationsCup: string;
  change: string;
  gained: string;
  newRow: string;
  noChange: string;
  up: (places: number) => string;
  down: (places: number) => string;
  flops: string;
  flopsNote: string;
  flopWhat: string;
  competition: string;
  noFlops: string;
  flop: Record<
    FlopKind,
    (data: {
      rank: number | null;
      firstRoundRank?: number | undefined;
      note?: string | undefined;
    }) => string
  >;
  overallRank: (rank: number) => string;
  bestMarks: string;
  bestMarksNote: string;
  judges: string;
  marks: string;
  markSum: string;
  round: (round: number) => string;
  facts: string;
  longestJump: string;
  biggestClimb: string;
  biggestDrop: string;
  climb: (from: number, to: number) => string;
  youngest: string;
  oldest: string;
  scorer: (age: number, rank: number) => string;
  disqualifications: string;
  perfectMarks: string;
  pointsShort: string;
  /** Reasons of a disqualification as FIS prints them, in the page language. */
  reasons: Record<string, string>;
  source: string;
  photosNote: string;
}

export const summary: Record<Lang, SummaryText> = {
  pl: {
    button: 'Podsumowanie zawodów',
    shortButton: 'Podsumowanie',
    title: (event) => `Podsumowanie: ${event}`,
    lead: (event) =>
      `Zwycięzcy, miejsca Polaków, zmiany w klasyfikacjach, wpadki faworytów i najwyższe noty sędziów: ${event}.`,
    backToEvent: 'Program zawodów',
    winners: 'Zwycięzcy',
    margin: (points) => `Przewaga zwycięzcy: ${points} pkt`,
    home: 'Polacy',
    place: 'Miejsce',
    distances: 'Odległości',
    total: 'Nota',
    noAdvance: 'bez awansu',
    outsideScoring: 'poza trzydziestką',
    disqualifiedShort: 'DSQ',
    notStartedShort: 'DNS',
    teamPlace: (rank) => `Polska: ${rank}. miejsce`,
    cup: 'Klasyfikacja generalna',
    cupNote:
      'Czołowa dziesiątka po zawodach i zmiana względem stanu sprzed nich.',
    nationsCup: 'Puchar Narodów',
    change: 'Zmiana',
    gained: 'Zdobyte punkty',
    newRow: 'nowy',
    noChange: 'bez zmian',
    up: (places) => `▲ ${places}`,
    down: (places) => `▼ ${places}`,
    flops: 'Największe wpadki',
    flopWhat: 'Wpadka',
    competition: 'Konkurs',
    flopsNote:
      'Zawodnicy z czołowej dziesiątki klasyfikacji generalnej, którzy odpadli w kwalifikacjach albo nie weszli do serii finałowej, oraz ci, którzy po pierwszej serii byli w czołowej szóstce i spadli o co najmniej 8 miejsc.',
    noFlops: 'Bez wpadek: faworyci zrobili swoje.',
    flop: {
      'not-qualified': ({ rank }) =>
        `nie przeszedł kwalifikacji (${rank}. miejsce)`,
      'no-final-round': ({ rank }) =>
        `bez awansu do serii finałowej (${rank}. miejsce)`,
      dropped: ({ rank, firstRoundRank }) =>
        `spadek z ${firstRoundRank}. miejsca po pierwszej serii na ${rank}.`,
      disqualified: ({ note }) =>
        note ? `dyskwalifikacja (${note})` : 'dyskwalifikacja',
    },
    overallRank: (rank) => `${rank}. w klasyfikacji generalnej`,
    bestMarks: 'Najwyższe noty sędziów',
    bestMarksNote:
      'Suma trzech środkowych not z pięciu; najwyższa i najniższa odpadają i są wyszarzone. Maksimum to 60 punktów.',
    judges: 'Sędziowie',
    marks: 'Noty',
    markSum: 'Suma',
    round: (round) => `seria ${round}`,
    facts: 'Ciekawostki',
    longestJump: 'Najdłuższe skoki',
    biggestClimb: 'Największe awanse w serii finałowej',
    biggestDrop: 'Największe spadki w serii finałowej',
    climb: (from, to) => `z ${from}. na ${to}. miejsce`,
    youngest: 'Najmłodszy z punktami',
    oldest: 'Najstarszy z punktami',
    scorer: (age, rank) => `${age} lat, ${rank}. miejsce`,
    disqualifications: 'Dyskwalifikacje',
    perfectMarks: 'Noty 20,0 od pojedynczych sędziów',
    pointsShort: 'pkt',
    reasons: {
      'Ski too long': 'za długie narty',
      'Suit size': 'za duży kombinezon',
      'Boots sole height': 'za wysoka podeszwa butów',
      'Helmet missing conformity label': 'brak etykiety homologacji na kasku',
    },
    source: 'Źródło: oficjalne wyniki FIS',
    photosNote:
      'Zdjęcie przedstawia skocznię, a portrety pochodzą z archiwum strony; zdjęć z samych zawodów na wolnej licencji nie ma.',
  },
  en: {
    button: 'Event summary',
    shortButton: 'Summary',
    title: (event) => `Summary: ${event}`,
    lead: (event) =>
      `Winners, the places of the Poles, changes in the standings, favourites who failed and the best judges' marks: ${event}.`,
    backToEvent: 'Event program',
    winners: 'Winners',
    margin: (points) => `Winning margin: ${points} pts`,
    home: 'Poles',
    place: 'Place',
    distances: 'Distances',
    total: 'Points',
    noAdvance: 'did not advance',
    outsideScoring: 'outside the top 30',
    disqualifiedShort: 'DSQ',
    notStartedShort: 'DNS',
    teamPlace: (rank) => `Poland: place ${rank}`,
    cup: 'Overall standings',
    cupNote:
      'Top ten after the event and the change against the table before it.',
    nationsCup: 'Nations Cup',
    change: 'Change',
    gained: 'Points gained',
    newRow: 'new',
    noChange: 'no change',
    up: (places) => `▲ ${places}`,
    down: (places) => `▼ ${places}`,
    flops: 'Biggest flops',
    flopWhat: 'Flop',
    competition: 'Competition',
    flopsNote:
      'Athletes from the top ten of the overall standings who failed in a qualification or missed the final round, and those who were in the top six after the first round and lost at least 8 places.',
    noFlops: 'No flops: the favourites delivered.',
    flop: {
      'not-qualified': ({ rank }) => `did not qualify (place ${rank})`,
      'no-final-round': ({ rank }) => `missed the final round (place ${rank})`,
      dropped: ({ rank, firstRoundRank }) =>
        `fell from place ${firstRoundRank} after the first round to place ${rank}`,
      disqualified: ({ note }) =>
        note ? `disqualified (${note})` : 'disqualified',
    },
    overallRank: (rank) => `no. ${rank} in the overall standings`,
    bestMarks: "Best judges' marks",
    bestMarksNote:
      'Sum of the three middle marks out of five; the highest and the lowest are dropped and greyed out. The maximum is 60 points.',
    judges: 'Judges',
    marks: 'Marks',
    markSum: 'Sum',
    round: (round) => `round ${round}`,
    facts: 'Did you know',
    longestJump: 'Longest jumps',
    biggestClimb: 'Biggest climbs in the final round',
    biggestDrop: 'Biggest drops in the final round',
    climb: (from, to) => `from place ${from} to ${to}`,
    youngest: 'Youngest to score points',
    oldest: 'Oldest to score points',
    scorer: (age, rank) => `aged ${age}, place ${rank}`,
    disqualifications: 'Disqualifications',
    perfectMarks: 'Marks of 20.0 from single judges',
    pointsShort: 'pts',
    reasons: {},
    source: 'Source: official FIS results',
    photosNote:
      'The photo shows the hill and the portraits come from the site archive; there are no freely licensed photos of the event itself.',
  },
};
