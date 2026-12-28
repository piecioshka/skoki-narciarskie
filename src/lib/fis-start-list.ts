// Parser of the athletes on a FIS race page: the start list before the race,
// the results after it. Runtime imports carry the `.ts` extension: the update
// script runs this module directly under Node, outside of the Astro build.
import { splitRows } from './fis-season.ts';
import { splitName } from './fis-standings.ts';
import { decodeEntities, stripComments } from './html-text.ts';
import { toPersonKey } from './person-key.ts';
import type { Competition } from './schema';

export interface StartListAthlete {
  name: string;
  nation: string;
  fisCompetitorId: number;
  /** Start number; team and jumper in team competitions, e.g. `7-4`. */
  bib?: string;
}

/** Whether FIS has published the start list of the competition. */
export function hasStartList({ documents }: Competition): boolean {
  return (documents ?? []).some(({ label }) => label.startsWith('Start List'));
}

/**
 * In team competitions the athletes stand under their team and only the team
 * row has a nation; the team itself ("POLAND") has no given name.
 */
export function parseAthletes(html: string): StartListAthlete[] {
  let nation = '';

  return splitRows(html).flatMap((row) => {
    const clean = stripComments(row, '');
    const id = /competitorid=(\d+)/.exec(clean)?.[1];
    const rawName = /justify-left bold">\s*([^<]+?)\s*</.exec(clean)?.[1];
    // The first number of a row is the start order or the rank, in bold; the
    // start number is the gray one next to it.
    const bib =
      /<div class="g-lg-1 [^"]*\bgray\b[^"]*">\s*(\d+(?:-\d+)?)\s*</.exec(
        clean,
      )?.[1];

    nation = /country__name-short">([A-Z]{3})</.exec(clean)?.[1] ?? nation;
    if (!id || !rawName) {
      return [];
    }

    const { givenName, familyName } = splitName(decodeEntities(rawName));

    return givenName
      ? [
          {
            name: `${givenName} ${familyName}`,
            nation,
            fisCompetitorId: +id,
            ...(bib ? { bib } : {}),
          },
        ]
      : [];
  });
}

/** "Pawel Wasek" as "Paweł Wąsek", when that spelling is among the known. */
export function withKnownSpelling(name: string, known: string[]): string {
  const key = toPersonKey(name);

  return known.find((item) => toPersonKey(item) === key) ?? name;
}
