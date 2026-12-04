import { buildResultPages, type ResultPage } from './result-pages';
import { getResults } from './results';
import type { SeasonEvent } from './schema';
import { getTrainingResults } from './trainings';

/** Result pages of an event, from the results stored in the repository. */
export function getResultPages(event: SeasonEvent): ResultPage[] {
  return buildResultPages(event, {
    results: getResults,
    training: getTrainingResults,
  });
}
