// Fetches a men's Continental Cup season (schedule, documents, podiums and the
// Poles of every competition) from FIS into src/data/continental/seasons/.
// Usage: npm run continental -- [season]
// Without a season it refreshes the current one: events that are long over
// and complete stay as they are, so the hourly run asks only for the others.
// An older season is imported whole, with the pages cached in tmp/fis-cache.
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createFisClient, FIS_URL, fileCache } from '../src/lib/fis-client.ts';
import {
  cityTimeZone,
  cleanCity,
  isSettled,
  mergeCompetition,
  POLISH_NAMES,
} from '../src/lib/fis-continental.ts';
import { assignDocuments, parseDocuments } from '../src/lib/fis-documents.ts';
import {
  parsePodium,
  parseRaces,
  slugify,
  toCountryCode,
  toHillType,
  toKind,
  toTimeZone,
} from '../src/lib/fis-season.ts';
import {
  hasStartList,
  parseAthletes,
  withKnownSpelling,
} from '../src/lib/fis-start-list.ts';
import { decodeEntities } from '../src/lib/html-text.ts';
import {
  competitionSchema,
  eventSchema,
  seasonSchema,
  teamsSchema,
  type Competition,
  type SeasonEvent,
} from '../src/lib/schema.ts';
import {
  CONTINENTAL_SEASONS_DIR,
  latestSeason,
  SEASONS_DIR,
} from '../src/lib/season-files.ts';
import { writeJson } from '../src/lib/write-json.ts';

const CATEGORY = 'COC';

const season = process.argv[2] ?? latestSeason();

if (!/^\d{4}-\d{4}$/.test(season)) {
  throw new Error(`Season must look like 2026-2027, got: ${season}`);
}

const seasonCode = season.slice(5);
const isCurrent = season === latestSeason();
// The refresh of the current season must always see the current pages.
const fis = createFisClient(isCurrent ? {} : { cache: fileCache() });
const today = new Date().toISOString().slice(0, 10);
const target = new URL(`${season}.json`, CONTINENTAL_SEASONS_DIR);
const stored: SeasonEvent[] = existsSync(target)
  ? seasonSchema.parse(JSON.parse(readFileSync(target, 'utf8'))).events
  : [];

function readJsonDir(dir: URL): unknown[] {
  return existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => file.endsWith('.json'))
        .map((file): unknown =>
          JSON.parse(readFileSync(new URL(file, dir), 'utf8')),
        )
    : [];
}

// FIS writes names in plain ASCII; the squads and the lists stored before
// have them with Polish letters.
const spellings = [
  ...readJsonDir(new URL('../teams/', SEASONS_DIR)).flatMap((raw) =>
    (teamsSchema.parse(raw).nations['POL']?.teams ?? []).flatMap(
      (team) => team.athletes,
    ),
  ),
  ...[SEASONS_DIR, CONTINENTAL_SEASONS_DIR]
    .flatMap(readJsonDir)
    .flatMap((raw) => seasonSchema.parse(raw).events)
    .flatMap((event) => event.competitions)
    .flatMap((competition) => competition.polishAthletes),
]
  .map((athlete) => athlete.name)
  .concat(POLISH_NAMES)
  // A name in plain ASCII must not hide its Polish spelling.
  .sort((a, b) => Number(/[^ -~]/.test(b)) - Number(/[^ -~]/.test(a)));

/** Podium and Poles of a competition, both from its FIS race page. */
async function withRacePage(competition: Competition): Promise<Competition> {
  if (competition.status === 'cancelled') {
    return competition;
  }
  if (competition.date > today && !hasStartList(competition)) {
    return competition;
  }

  const page = await fis.get(
    `${FIS_URL}/general/results.html?sectorcode=JP&raceid=${competition.fisRaceId}`,
  );

  return {
    ...competition,
    results: competitionSchema.shape.results.parse(
      // Before the results the page lists the athletes in the start order.
      />\s*Order\s*</.test(page)
        ? []
        : parsePodium(page, competition.kind !== 'individual'),
    ),
    polishAthletes: parseAthletes(page)
      .filter((athlete) => athlete.nation === 'POL')
      .map(({ name, fisCompetitorId, bib }) => ({
        name: withKnownSpelling(name, spellings),
        fisCompetitorId,
        bib,
      })),
  };
}

async function readEvent(
  fisEventId: number,
  toSlug: (city: string) => string,
): Promise<SeasonEvent | undefined> {
  const page = await fis.get(
    `${FIS_URL}/general/event-details.html?sectorcode=JP&eventid=${fisEventId}&seasoncode=${seasonCode}`,
  );
  const title = /<title>\s*FIS \| (.+?) \(([A-Z]{3})\) - Event Details/.exec(
    page,
  );
  const races = parseRaces(page, CATEGORY);
  const [first] = races;

  if (!title || !first) {
    return undefined;
  }

  const city = cleanCity(decodeEntities(title[1] ?? ''));
  const countryCode = toCountryCode(title[2] ?? '');
  const event = eventSchema.parse({
    slug: toSlug(city),
    type: 'continental-cup',
    tags: [],
    fisEventId,
    city,
    countryCode,
    hillName: null,
    timeZone: cityTimeZone(city) ?? toTimeZone(first.timeZone, countryCode),
    channels: [],
    competitions: races.map((race) => ({
      fisRaceId: race.fisRaceId,
      // A codex names another race every season, so old ones are not kept.
      ...(isCurrent && race.fisCodex ? { fisCodex: race.fisCodex } : {}),
      kind: toKind(race),
      hillSize: null,
      hillType: toHillType(race.description),
      date: race.date,
      time: race.time,
      status: race.cancelled ? 'cancelled' : 'scheduled',
    })),
  });
  const documented = isCurrent
    ? assignDocuments(event, parseDocuments(page))
    : event;
  const before = stored.find((item) => item.fisEventId === fisEventId);
  const competitions: Competition[] = [];

  for (const competition of documented.competitions) {
    competitions.push(
      mergeCompetition(
        await withRacePage(competition),
        before?.competitions.find(
          (item) => item.fisRaceId === competition.fisRaceId,
        ),
      ),
    );
  }
  return { ...documented, competitions };
}

const calendar = await fis.get(
  `${FIS_URL}/ski-jumping/calendar-results.html?sectorcode=JP&seasoncode=${seasonCode}&categorycode=${CATEGORY}&gendercode=M&seasonmonth=X-${seasonCode}&saveselection=-1`,
);
const eventIds = [
  ...new Set(
    [...calendar.matchAll(/eventid=(\d+)/g)].map((match) => Number(match[1])),
  ),
];

// A broken calendar page must not wipe the stored season.
if (eventIds.length === 0) {
  throw new Error(`No Continental Cup events in the FIS calendar of ${season}`);
}

// An event keeps its address even when FIS puts another one before it.
const slugs = new Map(stored.map((event) => [event.fisEventId, event.slug]));

function slugOf(fisEventId: number, city: string): string {
  const base = slugify(city);
  const taken = new Set(slugs.values());
  let slug = slugs.get(fisEventId) ?? base;

  for (let count = 2; !slugs.has(fisEventId) && taken.has(slug); count += 1) {
    slug = `${base}-${count}`;
  }
  slugs.set(fisEventId, slug);
  return slug;
}

const events: SeasonEvent[] = [];

for (const fisEventId of eventIds) {
  const before = stored.find((item) => item.fisEventId === fisEventId);

  if (isCurrent && before && isSettled(before, today)) {
    events.push(before);
    continue;
  }

  const event = await readEvent(fisEventId, (city) => slugOf(fisEventId, city));

  if (event) {
    events.push(event);
    console.log(`${event.slug}: ${event.competitions.length} competitions`);
  }
}

mkdirSync(CONTINENTAL_SEASONS_DIR, { recursive: true });
await writeJson(
  target,
  seasonSchema.parse({ id: season, cup: 'continental-cup', events }),
);
console.log(`${season}: ${events.length} events written`);
