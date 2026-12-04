import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseTraining } from './fis-training';

// Excerpt of a real FIS PDF after `pdftotext -tsv`.
const athletes = parseTraining(
  readFileSync(new URL('fixtures/fis-training.tsv', import.meta.url), 'utf8'),
);

describe('parseTraining', () => {
  it('reads both rounds of an athlete', () => {
    expect(athletes.find((athlete) => athlete.familyName === 'Waszek')).toEqual(
      {
        givenName: 'Kamil',
        familyName: 'Waszek',
        nation: 'POL',
        jumps: [
          { round: 1, distance: 131, points: 70.1, rank: 47 },
          { round: 2, distance: 125, points: 59.3, rank: 38 },
        ],
      },
    );
  });

  it('sorts by the first round, athletes who did not start last', () => {
    expect(athletes.map((athlete) => athlete.familyName)).toEqual([
      'Zniszczol',
      'Waszek',
      'Sarniak',
      'Vassilyev',
    ]);
    expect(athletes.at(-1)?.jumps).toEqual([]);
  });

  it('finds nothing in a text without the results table', () => {
    expect(parseTraining('')).toEqual([]);
  });
});
