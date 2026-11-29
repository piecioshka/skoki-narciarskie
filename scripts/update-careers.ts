// Fetches the FIS biography of every athlete in the data (overall standings,
// competition results, Polish start lists) and writes the career World Cup
// wins and podiums (individual competitions), the birth date and the club to
// src/data/careers.json.
// Usage: npm run careers
import { readdirSync, readFileSync } from 'node:fs';
import {
  parsePodiums,
  parseProfile,
  type AthleteProfile,
  type CareerPodiums,
} from '../src/lib/fis-careers.ts';
import { createFisClient, FIS_URL, fileCache } from '../src/lib/fis-client.ts';
import { seasonSchema, standingsSchema } from '../src/lib/schema.ts';
import { writeJson } from '../src/lib/write-json.ts';

const STANDINGS_DIR = new URL('../src/data/standings/', import.meta.url);
const SEASONS_DIR = new URL('../src/data/seasons/', import.meta.url);
const fis = createFisClient({ cache: fileCache() });

function readJson(file: string, dir: URL): unknown {
  return JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
}

const ids = new Set<number>();

for (const file of readdirSync(STANDINGS_DIR)) {
  for (const row of standingsSchema.parse(readJson(file, STANDINGS_DIR)).rows) {
    ids.add(row.fisCompetitorId);
  }
}
for (const file of readdirSync(SEASONS_DIR)) {
  for (const event of seasonSchema.parse(readJson(file, SEASONS_DIR)).events) {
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

const careers: Record<string, CareerPodiums & Partial<AthleteProfile>> = {};
let done = 0;

for (const id of [...ids].sort((a, b) => a - b)) {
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
    console.log(`${done}/${ids.size}`);
  }
}

await writeJson(new URL('../src/data/careers.json', import.meta.url), careers);
console.log(`${ids.size} athletes written`);
