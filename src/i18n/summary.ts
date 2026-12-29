import type { CupPeriod } from '../lib/cup-points';
import type { FlopKind } from '../lib/event-summary';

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
  finalists: string;
  team: string;
  cup: string;
  cupNote: string;
  /** Which standing of the Continental Cup the tables show. */
  periodTitle: Record<CupPeriod, string>;
  periodNote: string;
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
  /** Reason of a disqualification, translated from the wording of FIS. */
  reason: (note: string) => string;
  source: string;
  photosNote: string;
}

// FIS words the same reason in many ways; the first pattern that fits wins.
const REASONS: [RegExp, string][] = [
  [/permeability/i, 'zła przepuszczalność materiału kombinezonu'],
  [/crotch/i, 'krok kombinezonu niezgodny z przepisami'],
  [/leg length|leg exceeds/i, 'zła długość nogawki kombinezonu'],
  [/suit size|suit exceeds/i, 'za duży kombinezon'],
  [/boots sole height/i, 'za wysoka podeszwa butów'],
  [/shoes exceeds/i, 'za duże buty'],
  [/helmet missing conformity/i, 'brak etykiety homologacji na kasku'],
  [/ski too long|too long ski/i, 'za długie narty'],
  [/gloves/i, 'rękawice niezgodne z przepisami'],
  [/shields|spoilers/i, 'osłony albo spoilery niezgodne z przepisami'],
  [/mounting of front binding/i, 'źle zamontowane wiązanie'],
];

export const summary: SummaryText = {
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
  finalists: 'Drużyny w II serii',
  team: 'Drużyna',
  cup: 'Klasyfikacja generalna',
  cupNote:
    'Czołowa dziesiątka po zawodach i zmiana względem stanu sprzed nich.',
  periodTitle: { summer: 'lato', winter: 'zima' },
  periodNote:
    'Letnie i zimowe konkursy Pucharu Kontynentalnego mają osobne klasyfikacje. Punkty liczone z wyników konkursów.',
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
  reason: (note) => {
    const known = REASONS.find(([pattern]) => pattern.test(note))?.[1];
    const size = /(\d+) ?mm/.exec(note)?.[1];

    return known ? `${known}${size ? `, ${size} mm` : ''}` : note;
  },
  source: 'Źródło: oficjalne wyniki FIS',
  photosNote:
    'Zdjęcie przedstawia skocznię, a portrety pochodzą z archiwum strony; zdjęć z samych zawodów na wolnej licencji nie ma.',
};
