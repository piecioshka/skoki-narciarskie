// Which race FIS files an official training under. It has no runtime imports
// on purpose: the update script runs it directly under Node, outside of the
// Astro build.
import type { Competition } from './schema';

type Dated = Pick<Competition, 'kind' | 'date' | 'fisCodex'>;

/**
 * Training has no race of its own: FIS runs it, with its start list, live
 * scoring and results, under the codex of the qualification it prepares for.
 * That is the qualification of the same day, or the first one after it when
 * the training day has none.
 */
export function findTrainingRace<T extends Dated>(
  training: Dated,
  competitions: readonly T[],
): T | undefined {
  return competitions
    .filter(
      (item) =>
        item.kind === 'qualification' &&
        item.fisCodex !== undefined &&
        item.date >= training.date,
    )
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}
