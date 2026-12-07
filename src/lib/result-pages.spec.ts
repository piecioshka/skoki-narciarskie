import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildResultPages } from './result-pages';
import {
  competitionResultsSchema,
  seasonSchema,
  trainingResultsSchema,
} from './schema';

function readData(path: string): unknown {
  return JSON.parse(
    readFileSync(new URL(`../data/${path}`, import.meta.url), 'utf8'),
  );
}

const season = seasonSchema.parse(readData('seasons/2026-2027.json'));
const event = season.events.find((item) => item.slug === 'lillehammer')!;
const training = trainingResultsSchema.parse(
  readData('trainings/2026-2027/lillehammer-2026-11-20.json'),
);
const pages = buildResultPages(event, {
  results: (id) =>
    competitionResultsSchema.parse(readData(`results/2026-2027/${id}.json`)),
  training: (item) => (item.kind === 'training' ? training : undefined),
});
const rowsOf = (slug: string) =>
  pages.find((page) => page.slug === slug)?.rows ?? [];

describe('buildResultPages', () => {
  it('makes a page per training, qualification, round and competition', () => {
    expect(pages.map((page) => page.slug)).toEqual([
      'trening-2026-11-20-1',
      'kwalifikacje-2026-11-20',
      'mieszany-2026-11-20-seria-1',
      'mieszany-2026-11-20-seria-2',
      'mieszany-2026-11-20',
      'indywidualny-2026-11-21-seria-1',
      'indywidualny-2026-11-21-seria-2',
      'indywidualny-2026-11-21',
      'kwalifikacje-2026-11-22',
      'indywidualny-2026-11-22-seria-1',
      'indywidualny-2026-11-22-seria-2',
      'indywidualny-2026-11-22',
    ]);
  });

  it('lists the finalists alone in the second round, best first', () => {
    const rows = rowsOf('indywidualny-2026-11-21-seria-2');

    expect(rows).toHaveLength(30);
    expect(rows[0]?.rank).toBe(1);
    expect(rows.every((row) => row.distances.length === 1)).toBe(true);
  });

  it('ranks teams by the points of the round', () => {
    const rows = rowsOf('mieszany-2026-11-20-seria-2');
    const points = rows.map((row) => row.points);

    expect(rows).toHaveLength(8);
    expect(points).toEqual([...points].sort((a, b) => b - a));
    expect(rows[0]?.members).toHaveLength(4);
  });

  it('puts athletes who skipped the training last', () => {
    expect(rowsOf('trening-2026-11-20-1').at(-1)).toMatchObject({
      rank: null,
      status: 'not-started',
    });
  });

  it('keeps addresses apart when a day has two competitions of a kind', () => {
    const [competition] = event.competitions.filter(
      (item) => item.kind === 'qualification',
    );
    const twice = buildResultPages(
      { ...event, competitions: [competition!, competition!] },
      {
        results: () =>
          competitionResultsSchema.parse(
            readData('results/2026-2027/7796.json'),
          ),
        training: () => undefined,
      },
    );

    expect(twice.map((page) => page.slug)).toEqual([
      'kwalifikacje-2026-11-20',
      'kwalifikacje-2026-11-20-nr-2',
    ]);
  });
});
