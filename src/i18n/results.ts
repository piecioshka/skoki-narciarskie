import type { Lang } from '.';
import type { ResultPage } from '../lib/result-pages';

interface ResultsText {
  /** Name of a page, as in the program of the event. */
  label: (page: Pick<ResultPage, 'competition' | 'round'>) => string;
  otherResults: string;
  judgePoints: string;
  wind: string;
  gate: string;
  distance: string;
  round: (round: number) => string;
  source: string;
}

export const results: Record<Lang, ResultsText> = {
  pl: {
    label: ({ competition, round }) =>
      competition.kind === 'training'
        ? `Wyniki ${round}. treningu`
        : competition.kind === 'qualification'
          ? 'Wyniki kwalifikacji'
          : round === undefined
            ? 'Wyniki konkursu'
            : `Wyniki ${round}. serii`,
    otherResults: 'Inne wyniki zawodów',
    judgePoints: 'Noty',
    wind: 'Wiatr',
    gate: 'Belka',
    distance: 'Odległość',
    round: (round) => `${round}. seria`,
    source: 'Źródło: FIS (PDF)',
  },
  en: {
    label: ({ competition, round }) =>
      competition.kind === 'training'
        ? `Training ${round} results`
        : competition.kind === 'qualification'
          ? 'Qualification results'
          : round === undefined
            ? 'Competition results'
            : `Round ${round} results`,
    otherResults: 'Other results of the event',
    judgePoints: 'Judges',
    wind: 'Wind',
    gate: 'Gate',
    distance: 'Distance',
    round: (round) => `Round ${round}`,
    source: 'Source: FIS (PDF)',
  },
};
