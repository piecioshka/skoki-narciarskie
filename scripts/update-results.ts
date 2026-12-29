// Downloads the result PDFs of every finished competition of a season in both
// cups ("Official Results", "Qualification Results" and the two standings
// printed after a competition), reads them with `pdftotext` and writes the full
// results to src/data/results/<season>/<fisRaceId>.json. Official trainings
// have no race id and go to src/data/trainings/<season>/<event>-<date>.json.
// The Continental Cup goes to src/data/continental/results/<season>/, without
// the standings.
// Usage: npm run results -- [season]
// Needs `pdftotext` (poppler) in PATH. A competition is read again only when
// FIS replaces its results PDF.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import {
  REQUEST_GAP_MS,
  RETRY_WAIT_MS,
  USER_AGENT,
} from '../src/lib/fis-client.ts';
import {
  parseCupStanding,
  parseIndividualResults,
  parseJudges,
  parseNationsStanding,
  parseTeamResults,
} from '../src/lib/fis-results.ts';
import { parseTraining } from '../src/lib/fis-training.ts';
import {
  CONTINENTAL_SEASONS_DIR,
  latestSeason,
  SEASONS_DIR,
} from '../src/lib/season-files.ts';
import {
  competitionResultsSchema,
  seasonSchema,
  trainingResultsSchema,
  type Competition,
  type CompetitionResults,
  type Cup,
} from '../src/lib/schema.ts';
import { writeJson } from '../src/lib/write-json.ts';

const RESULT_LABELS = ['Official Results', 'Qualification Results'];
const TRAINING_LABEL = 'Results Training';
const TEAM_KINDS = ['team', 'super-team', 'mixed-team'];
const PDF_CACHE = new URL('../tmp/fis-pdf/', import.meta.url);
const MAX_ATTEMPTS = 4;

const season = process.argv[2] ?? latestSeason();

if (!/^\d{4}-\d{4}$/.test(season)) {
  throw new Error(`Season must look like 2026-2027, got: ${season}`);
}

const CUPS = [
  { seasonsDir: SEASONS_DIR, results: '../src/data/results/' },
  {
    seasonsDir: CONTINENTAL_SEASONS_DIR,
    results: '../src/data/continental/results/',
  },
];
const trainingsDir = new URL(
  `../src/data/trainings/${season}/`,
  import.meta.url,
);
let requested = false;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Text of a FIS PDF, laid out as on the page or as a table of words with their
 * positions; downloads are kept in tmp/.
 */
async function pdfText(
  url: string,
  format: '-layout' | '-tsv' = '-layout',
): Promise<string> {
  const file = new URL(url.split('/').at(-1) ?? 'file.pdf', PDF_CACHE);

  for (let attempt = 1; !existsSync(file); attempt += 1) {
    if (requested) {
      await sleep(REQUEST_GAP_MS);
    }
    requested = true;

    const response = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
    });

    if (response.ok) {
      writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    } else if (response.status === 429 && attempt < MAX_ATTEMPTS) {
      console.log(`429 from FIS, waiting (attempt ${attempt})`);
      await sleep(RETRY_WAIT_MS);
    } else {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
  }
  return execFileSync('pdftotext', [format, file.pathname, '-'], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function documentUrl(
  competition: Competition,
  labels: string[],
): string | undefined {
  return competition.documents?.find((item) => labels.includes(item.label))
    ?.url;
}

function readStored(file: URL): CompetitionResults | undefined {
  return existsSync(file)
    ? competitionResultsSchema.parse(JSON.parse(readFileSync(file, 'utf8')))
    : undefined;
}

async function readResults(
  competition: Competition,
  fisRaceId: number,
  sourceUrl: string,
  cup: Cup,
): Promise<CompetitionResults> {
  const text = await pdfText(sourceUrl);
  // The standings after a competition feed the World Cup summary pages only.
  const standingUrl = (label: string): string | undefined =>
    cup === 'world-cup' ? documentUrl(competition, [label]) : undefined;
  const cupUrl = standingUrl('World Cup Standing');
  const nationsUrl = standingUrl('Nations Cup Standing');
  const isTeam = TEAM_KINDS.includes(competition.kind);
  const rows = isTeam ? parseTeamResults(text) : parseIndividualResults(text);

  if (rows.length === 0) {
    throw new Error('no rows found in the results PDF');
  }
  return competitionResultsSchema.parse({
    fisRaceId,
    sourceUrl,
    judges: parseJudges(text),
    ...(isTeam ? { teams: rows } : { athletes: rows }),
    ...(cupUrl ? { cupStanding: parseCupStanding(await pdfText(cupUrl)) } : {}),
    ...(nationsUrl
      ? { nationsStanding: parseNationsStanding(await pdfText(nationsUrl)) }
      : {}),
  });
}

/** Writes the results of a training unless the same PDF was read before. */
async function updateTraining(file: URL, sourceUrl: string): Promise<boolean> {
  if (
    existsSync(file) &&
    trainingResultsSchema.parse(JSON.parse(readFileSync(file, 'utf8')))
      .sourceUrl === sourceUrl
  ) {
    return false;
  }
  await writeJson(
    file,
    trainingResultsSchema.parse({
      sourceUrl,
      athletes: parseTraining(await pdfText(sourceUrl, '-tsv')),
    }),
  );
  return true;
}

mkdirSync(PDF_CACHE, { recursive: true });
mkdirSync(trainingsDir, { recursive: true });

let written = 0;

for (const { seasonsDir, results } of CUPS) {
  const seasonFile = new URL(`${season}.json`, seasonsDir);

  if (!existsSync(seasonFile)) {
    console.log(`${basename(seasonFile.pathname)}: no such season, skipped`);
    continue;
  }

  const data = seasonSchema.parse(JSON.parse(readFileSync(seasonFile, 'utf8')));
  const resultsDir = new URL(`${results}${season}/`, import.meta.url);

  mkdirSync(resultsDir, { recursive: true });

  for (const event of data.events) {
    for (const competition of event.competitions) {
      const isTraining = competition.kind === 'training';
      const sourceUrl = documentUrl(
        competition,
        isTraining ? [TRAINING_LABEL] : RESULT_LABELS,
      );
      const { fisRaceId } = competition;

      if (!sourceUrl || (fisRaceId === null && !isTraining)) {
        continue;
      }
      try {
        if (isTraining || fisRaceId === null) {
          const file = new URL(
            `${event.slug}-${competition.date}.json`,
            trainingsDir,
          );

          if (await updateTraining(file, sourceUrl)) {
            written += 1;
            console.log(`${event.slug} training ${competition.date}`);
          }
          continue;
        }

        const file = new URL(`${fisRaceId}.json`, resultsDir);

        if (readStored(file)?.sourceUrl === sourceUrl) {
          continue;
        }
        await writeJson(
          file,
          await readResults(competition, fisRaceId, sourceUrl, data.cup),
        );
        written += 1;
        console.log(`${event.slug} ${competition.kind} ${competition.date}`);
      } catch (error) {
        // One unreadable PDF must not stop the rest of the refresh.
        console.error(
          `${event.slug} ${competition.kind} ${competition.date}: ${String(error)}`,
        );
        process.exitCode = 1;
      }
    }
  }
}
console.log(`${written} competition(s) written`);
