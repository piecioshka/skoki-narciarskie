import {
  trainingResultsSchema,
  type Competition,
  type TrainingResults,
} from './schema';

// Results of official trainings, written by `npm run results`.
const files = import.meta.glob('../data/trainings/*/*.json', {
  eager: true,
  import: 'default',
});

const bySourceUrl = new Map(
  Object.values(files).map((raw) => {
    const results = trainingResultsSchema.parse(raw);

    return [results.sourceUrl, results];
  }),
);

/** Results of an official training, when its PDF has been read. */
export function getTrainingResults(
  competition: Competition,
): TrainingResults | undefined {
  return competition.documents
    ?.map((document) => bySourceUrl.get(document.url))
    .find((results) => results !== undefined);
}
