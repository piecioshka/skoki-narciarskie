// Fetches the men's overall standings of the World Cup and the Continental Cup
// from FIS and writes them to src/data/standings/<season>.json and
// src/data/continental/standings/<season>.json.
// Usage: npm run standings -- [season]
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createFisClient, FIS_URL } from '../src/lib/fis-client.ts';
import { cupFileToWrite, parseStandings } from '../src/lib/fis-standings.ts';
import { latestSeason } from '../src/lib/season-files.ts';
import { standingsSchema } from '../src/lib/schema.ts';
import { writeJson } from '../src/lib/write-json.ts';

// FIS code of each cup and where its tables are kept.
const CUPS = [
  { code: 'WC', dir: '../src/data/standings/' },
  { code: 'COC', dir: '../src/data/continental/standings/' },
];
// No cache: the hourly refresh must always see the current standings.
const fis = createFisClient();
const latest = latestSeason();
const season = process.argv[2] ?? latest;

if (!/^\d{4}-\d{4}$/.test(season)) {
  throw new Error(`Season must look like 2026-2027, got: ${season}`);
}

for (const { code, dir } of CUPS) {
  const sourceUrl = `${FIS_URL}/ski-jumping/cup-standings.html?sectorcode=JP&seasoncode=${season.slice(5)}&cupcode=${code}&disciplinecode=ALL&gendercode=M&nationcode=`;
  const parsed = parseStandings(await fis.get(sourceUrl));
  const target = new URL(`${dir}${season}.json`, import.meta.url);
  const existing = existsSync(target)
    ? standingsSchema.parse(JSON.parse(readFileSync(target, 'utf8')))
    : undefined;
  // Before the first competition FIS answers with another ranking instead of
  // an empty table, so rows of a different cup are dropped; they never
  // replace stored rows, and an unchanged table keeps its date.
  const file = cupFileToWrite({
    cupCode: parsed.cupCode,
    expectedCup: code,
    rows: parsed.rows,
    existingRows: existing?.rows,
    // An old season without a table gets no page.
    createEmpty: season === latest,
    today: new Date().toISOString().slice(0, 10),
  });

  if (file) {
    mkdirSync(new URL(dir, import.meta.url), { recursive: true });
    await writeJson(
      target,
      standingsSchema.parse({ season, sourceUrl, ...file }),
    );
  }
  console.log(
    `${season} ${code}: ${file ? `${file.rows.length} rows` : 'unchanged'} (cup on page: ${parsed.cupCode})`,
  );
}
