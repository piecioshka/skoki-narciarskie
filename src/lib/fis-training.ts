// Parser of the FIS "Results Official Training" PDF after `pdftotext -tsv`,
// which gives every word with its position on the page. The columns stand in
// the same place in every file, so a value is read by where it is printed.
import { splitName } from './fis-standings.ts';

export interface TrainingJump {
  round: number;
  distance: number;
  points: number;
  /** Place in the round; athletes with equal points share it. */
  rank: number;
}

export interface TrainingAthlete {
  givenName: string;
  familyName: string;
  nation: string;
  /** One per round; a round the athlete skipped is absent. */
  jumps: TrainingJump[];
}

interface Word {
  page: number;
  left: number;
  top: number;
  text: string;
}

/** Height of the two printed lines of one athlete. */
const ROW_HEIGHT = 14;
const BIB = [30, 48] as const;
const NAME = [48, 150] as const;
// Starts right of the birth month, which is printed just below the nation.
const NATION = [169, 190] as const;
// Columns of a round, counted from the left edge of its "SPEED" header.
const DISTANCE = [20, 50] as const;
const POINTS = [102, 127] as const;

function parseWords(tsv: string): Word[] {
  return tsv.split('\n').flatMap((line) => {
    const cells = line.split('\t');
    const [level, page, , , , , left, top] = cells.map(Number);
    const text = cells[11]?.trim();

    return level === 5 && page && left !== undefined && top !== undefined
      ? [{ page, left, top, text: text ?? '' }]
      : [];
  });
}

function inColumn(
  words: Word[],
  [from, to]: readonly [number, number],
  offset = 0,
): Word[] {
  return words.filter(
    (word) => word.left >= offset + from && word.left < offset + to,
  );
}

function parseJump(
  row: Word[],
  start: number,
  round: number,
): TrainingJump | undefined {
  const points = inColumn(row, POINTS, start).map((word) => word.text);
  const distance = inColumn(row, DISTANCE, start).find((word) =>
    /^\d+\.\d$/.test(word.text),
  );
  const value = points.find((text) => /^-?\d+\.\d$/.test(text));
  const rank = points.find((text) => /^=?\d+\.$/.test(text));

  return distance && value && rank
    ? {
        round,
        distance: Number(distance.text),
        points: Number(value),
        rank: Number(rank.replace(/[=.]/g, '')),
      }
    : undefined;
}

/** Athletes of an official training, best in the first round first. */
export function parseTraining(tsv: string): TrainingAthlete[] {
  const words = parseWords(tsv);
  const athletes: TrainingAthlete[] = [];

  for (const page of new Set(words.map((word) => word.page))) {
    const onPage = words.filter((word) => word.page === page);
    const header = onPage.find((word) => word.text === 'BIB');
    const rounds = onPage
      .filter(
        (word) =>
          header &&
          word.text === 'SPEED' &&
          Math.abs(word.top - header.top) < 5,
      )
      .map((word) => word.left)
      .sort((a, b) => a - b);
    const end =
      onPage.find((word) => word.text === 'Race' && word.left < NAME[0])?.top ??
      Infinity;

    for (const nation of inColumn(onPage, NATION)) {
      const row = onPage.filter(
        (word) =>
          word.top >= nation.top - 0.5 && word.top < nation.top + ROW_HEIGHT,
      );
      // The club is printed below the name, in line with nothing else.
      const name = inColumn(row, NAME)
        .filter((word) => word.top < nation.top + 0.5)
        .sort((a, b) => a.left - b.left)
        .map((word) => word.text)
        .join(' ');
      const hasBib = inColumn(row, BIB).some((word) => /^\d+$/.test(word.text));

      if (
        header &&
        hasBib &&
        nation.top > header.top &&
        nation.top < end &&
        /^[A-Z]{3}$/.test(nation.text)
      ) {
        athletes.push({
          ...splitName(name),
          nation: nation.text,
          jumps: rounds.flatMap((start, index) => {
            const jump = parseJump(row, start, index + 1);

            return jump ? [jump] : [];
          }),
        });
      }
    }
  }

  const firstRank = (athlete: TrainingAthlete): number =>
    athlete.jumps.find((jump) => jump.round === 1)?.rank ?? Infinity;

  return athletes.sort((a, b) =>
    firstRank(a) === firstRank(b) ? 0 : firstRank(a) - firstRank(b),
  );
}
