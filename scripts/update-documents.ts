// Fetches the PDF attachments (start lists, results, media stats, event
// program) from the FIS event pages and the Poles on each published start list
// from the race pages, and writes them to the season file.
// Usage: npm run documents -- [season] [event slug]
// Without a slug it checks every event that has not finished yet.
import { existsSync, readFileSync } from 'node:fs';
import { createFisClient, FIS_URL } from '../src/lib/fis-client.ts';
import { assignDocuments, parseDocuments } from '../src/lib/fis-documents.ts';
import {
  hasStartList,
  parseAthletes,
  withKnownSpelling,
} from '../src/lib/fis-start-list.ts';
import { latestSeason, SEASONS_DIR } from '../src/lib/season-files.ts';
import { seasonSchema, teamsSchema } from '../src/lib/schema.ts';
import { writeJson } from '../src/lib/write-json.ts';

// No cache: the hourly refresh must always see the current pages.
const fis = createFisClient();

const season = process.argv[2] ?? latestSeason();
const onlySlug = process.argv[3];

if (!/^\d{4}-\d{4}$/.test(season)) {
  throw new Error(`Season must look like 2026-2027, got: ${season}`);
}

const file = new URL(`${season}.json`, SEASONS_DIR);
// The raw file is edited in place, so keys keep their order and defaults
// filled in by the schema do not end up in the data.
const raw: unknown = JSON.parse(readFileSync(file, 'utf8'));
const data = seasonSchema.parse(raw);
const rawEvents: unknown[] =
  typeof raw === 'object' && raw !== null && 'events' in raw
    ? Array.isArray(raw.events)
      ? raw.events
      : []
    : [];
// An event still gets new files (results) on its last day.
const today = new Date().toISOString().slice(0, 10);

function isWanted(event: (typeof data.events)[number]): boolean {
  const lastDay = event.competitions
    .map((item) => item.date)
    .sort()
    .at(-1);

  return onlySlug
    ? event.slug === onlySlug
    : lastDay !== undefined && lastDay >= today;
}

async function fetchDocuments(eventId: number) {
  return parseDocuments(
    await fis.get(
      `${FIS_URL}/general/event-details.html?sectorcode=JP&eventid=${eventId}&seasoncode=${season.slice(5)}`,
    ),
  );
}

// FIS writes names in plain ASCII; the national teams and the lists already in
// the season file have them with Polish letters.
const spellings = [
  ...data.events.flatMap((event) =>
    event.competitions.flatMap((item) => item.polishAthletes),
  ),
  ...readTeamAthletes(),
].map((athlete) => athlete.name);

function readTeamAthletes(): { name: string }[] {
  const teamsFile = new URL(`../teams/${season}.json`, SEASONS_DIR);

  if (!existsSync(teamsFile)) {
    return [];
  }
  const teams = teamsSchema.parse(JSON.parse(readFileSync(teamsFile, 'utf8')));

  return (teams.nations['POL']?.teams ?? []).flatMap((team) => team.athletes);
}

async function fetchPolishAthletes(raceId: number) {
  const athletes = parseAthletes(
    await fis.get(
      `${FIS_URL}/general/results.html?sectorcode=JP&raceid=${raceId}`,
    ),
  );

  return athletes
    .filter((athlete) => athlete.nation === 'POL')
    .map(({ name, fisCompetitorId, bib }) => ({
      name: withKnownSpelling(name, spellings),
      fisCompetitorId,
      bib,
    }));
}

function writeDocuments(
  target: unknown,
  documents: { label: string; url: string }[] | undefined,
): void {
  if (typeof target !== 'object' || target === null) {
    return;
  }
  if (documents && documents.length > 0) {
    Reflect.set(target, 'documents', documents);
  } else {
    Reflect.deleteProperty(target, 'documents');
  }
}

for (const [index, event] of data.events.entries()) {
  if (isWanted(event)) {
    const updated = assignDocuments(
      event,
      await fetchDocuments(event.fisEventId),
    );
    const rawEvent = rawEvents[index];
    const rawCompetitions: unknown =
      typeof rawEvent === 'object' && rawEvent !== null
        ? Reflect.get(rawEvent, 'competitions')
        : undefined;

    writeDocuments(rawEvent, updated.documents);
    for (const [position, competition] of updated.competitions.entries()) {
      const target: unknown = Array.isArray(rawCompetitions)
        ? rawCompetitions[position]
        : undefined;

      writeDocuments(target, competition.documents);
      if (competition.fisRaceId !== null && hasStartList(competition)) {
        const athletes = await fetchPolishAthletes(competition.fisRaceId);

        // The PDF can be out before the race page has its list.
        if (
          athletes.length > 0 &&
          typeof target === 'object' &&
          target !== null
        ) {
          Reflect.set(target, 'polishAthletes', athletes);
        }
        console.log(
          `${event.slug} ${competition.fisRaceId}: ${athletes.length} Poles`,
        );
      }
    }
    console.log(
      `${event.slug}: ${updated.documents?.length ?? 0} event documents, ${updated.competitions.reduce((sum, item) => sum + (item.documents?.length ?? 0), 0)} competition documents`,
    );
  }
}

seasonSchema.parse(raw);
await writeJson(file, raw);
