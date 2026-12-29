// Fetches the FIS biography of every athlete in the data (overall standings,
// competition results and Polish start lists of both cups) and writes the
// career World Cup wins and podiums (individual competitions), the birth date
// and the club to src/data/careers.json.
// Usage: npm run careers [-- --missing]
// With --missing only athletes who are not in the file yet are fetched.
import { readdirSync, readFileSync } from 'node:fs';
import { parsePodiums, parseProfile } from '../src/lib/fis-careers.ts';
import { createFisClient, FIS_URL, fileCache } from '../src/lib/fis-client.ts';
import {
  careersSchema,
  seasonSchema,
  standingsSchema,
  type Career,
} from '../src/lib/schema.ts';
import {
  CONTINENTAL_SEASONS_DIR,
  SEASONS_DIR,
} from '../src/lib/season-files.ts';
import { writeJson } from '../src/lib/write-json.ts';

// Both cups: the World Cup and the Continental Cup.
const STANDINGS_DIRS = [
  new URL('../src/data/standings/', import.meta.url),
  new URL('../src/data/continental/standings/', import.meta.url),
];
const fis = createFisClient({ cache: fileCache() });

function readFiles(dirs: URL[]): unknown[] {
  return dirs.flatMap((dir) =>
    readdirSync(dir).map((file): unknown =>
      JSON.parse(readFileSync(new URL(file, dir), 'utf8')),
    ),
  );
}

const ids = new Set<number>();

for (const raw of readFiles(STANDINGS_DIRS)) {
  for (const row of standingsSchema.parse(raw).rows) {
    ids.add(row.fisCompetitorId);
  }
}
for (const raw of readFiles([SEASONS_DIR, CONTINENTAL_SEASONS_DIR])) {
  for (const event of seasonSchema.parse(raw).events) {
    for (const competition of event.competitions) {
      for (const person of [
        ...competition.results,
        ...competition.polishAthletes,
      ]) {
        if (person.fisCompetitorId !== undefined) {
          ids.add(person.fisCompetitorId);
        }
      }
    }
  }
}

const TARGET = new URL('../src/data/careers.json', import.meta.url);
const known = process.argv.includes('--missing')
  ? careersSchema.parse(JSON.parse(readFileSync(TARGET, 'utf8')))
  : {};
const careers: Record<string, Career> = {};
const wanted = [...ids].filter((id) => !(String(id) in known));
let done = 0;

for (const id of [...ids].sort((a, b) => a - b)) {
  const stored = known[String(id)];

  if (stored) {
    careers[String(id)] = stored;
    continue;
  }

  const page = await fis.get(
    `${FIS_URL}/general/athlete-biography.html?sectorcode=JP&competitorid=${id}&type=podiums`,
  );

  const profile = parseProfile(page);

  careers[String(id)] = {
    ...parsePodiums(page),
    ...(profile.birthDate ? { birthDate: profile.birthDate } : {}),
    ...(profile.club ? { club: profile.club } : {}),
  };
  done += 1;
  if (done % 25 === 0) {
    console.log(`${done}/${wanted.length}`);
  }
}

await writeJson(TARGET, careers);
console.log(`${ids.size} athletes written`);
