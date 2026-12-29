// Parsers of the FIS event and results pages used to import a finished
// season. Runtime imports carry the `.ts` extension: the import script runs
// this module directly under Node, outside of the Astro build.
import { splitName } from './fis-standings.ts';
import { decodeEntities, htmlToText, stripComments } from './html-text.ts';
import { getNationCountryCode } from './links.ts';

export interface Race {
  fisRaceId: number;
  /** Race number FIS shows as "Codex"; repeats every season. */
  fisCodex?: string;
  date: string;
  time: string | null;
  timeZone: string;
  description: string;
  cancelled: boolean;
  mixed: boolean;
}

export type PodiumPlace =
  | { rank: number; nation: string }
  | { rank: number; name: string; nation: string; fisCompetitorId: number };

export function slugify(city: string): string {
  return city
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Table rows of a FIS page, each as a fragment of HTML. */
export function splitRows(html: string): string[] {
  return html.split(/<(?:a|div)[^>]*class="table-row[^"]*"/).slice(1);
}

/** Men's and mixed races of one cup on an event page (no qualifications, no women). */
export function parseRaces(html: string, category = 'WC'): Race[] {
  return splitRows(html).flatMap((row) => {
    const id = /raceid=(\d+)/.exec(row)?.[1];
    const when =
      /data-date="([^"]*)"\s+data-time="([^"]*)"\s+data-timezone="([^"]*)"/.exec(
        row,
      );
    const text = htmlToText(row);
    const kind = /\d{4} (.+?) ([A-Z]{2,5}) ([AMW])\b/.exec(text);

    if (!id || !when || !kind || kind[2] !== category || kind[3] === 'W') {
      return [];
    }

    const number = /\b(\d{4}) (?:review )?[A-Z]/.exec(text)?.[1];
    // Without a codex the year of the date stands before the description.
    const codex = number === when[1]?.slice(0, 4) ? undefined : number;
    const words = (kind[1] ?? '').split(' ');

    return [
      {
        fisRaceId: Number(id),
        ...(codex ? { fisCodex: codex } : {}),
        date: when[1] ?? '',
        time: when[2] || null,
        timeZone: when[3] ?? 'UTC',
        // The page prints the description twice (desktop and mobile).
        description: words.slice(0, words.length / 2).join(' '),
        cancelled: /\bCancelled\b/.test(text),
        mixed: kind[3] === 'A',
      },
    ];
  });
}

export function toKind(race: Race): string {
  if (race.mixed) {
    return 'mixed-team';
  }
  if (/super team/i.test(race.description)) {
    return 'super-team';
  }
  return /team/i.test(race.description) ? 'team' : 'individual';
}

export function toHillType(description: string): string {
  if (/flying/i.test(description)) {
    return 'flying';
  }
  return /normal/i.test(description) ? 'normal' : 'large';
}

/**
 * Top three of a results page. In team results only the team rows have a
 * bold rank, so the athletes listed under a team are skipped.
 */
export function parsePodium(html: string, team: boolean): PodiumPlace[] {
  const places = splitRows(html).flatMap((row): PodiumPlace[] => {
    const clean = stripComments(row, '');
    const rank = /<div class="[^"]*justify-right[^"]*">\s*(\d+)\s*<\/div>/.exec(
      clean,
    );
    const isRank =
      rank && /\bbold\b/.test(rank[0]) && !/\bgray\b/.test(rank[0]);
    const name = /justify-left bold">\s*([^<]+?)\s*</.exec(clean)?.[1];
    const nation = /country__name-short">([A-Z]{3})</.exec(clean)?.[1];
    const competitor = /competitorid=(\d+)/.exec(clean)?.[1];

    if (!isRank || !rank || !name || !nation) {
      return [];
    }

    const { givenName, familyName } = splitName(decodeEntities(name));

    return [
      team
        ? { rank: Number(rank[1]), nation }
        : {
            rank: Number(rank[1]),
            name: `${givenName} ${familyName}`.trim(),
            nation,
            fisCompetitorId: Number(competitor),
          },
    ];
  });

  return places.filter((place) => place.rank <= 3).slice(0, 3);
}

/** Country code of a host nation; throws on a nation the flags do not know. */
export function toCountryCode(nation: string): string {
  const code = getNationCountryCode(nation);

  // An unknown host would end up without a flag, so the import stops instead.
  if (!code) {
    throw new Error(
      `Unknown host nation: ${nation}; add it to FIS_NATIONS in src/lib/links.ts`,
    );
  }
  return code;
}

// FIS leaves the time zone of some older events empty; the host country
// decides then (Russia hosted only in Nizhny Tagil, Canada only in Whistler).
const ZONES: Record<string, string> = {
  AT: 'Europe/Vienna',
  CA: 'America/Vancouver',
  CH: 'Europe/Zurich',
  CN: 'Asia/Shanghai',
  CZ: 'Europe/Prague',
  DE: 'Europe/Berlin',
  EE: 'Europe/Tallinn',
  FI: 'Europe/Helsinki',
  FR: 'Europe/Paris',
  IT: 'Europe/Rome',
  JP: 'Asia/Tokyo',
  KR: 'Asia/Seoul',
  KZ: 'Asia/Almaty',
  NO: 'Europe/Oslo',
  PL: 'Europe/Warsaw',
  RO: 'Europe/Bucharest',
  RU: 'Asia/Yekaterinburg',
  SE: 'Europe/Stockholm',
  SI: 'Europe/Ljubljana',
  SK: 'Europe/Bratislava',
  TR: 'Europe/Istanbul',
  US: 'America/New_York',
};

export function toTimeZone(
  fromFis: string | undefined,
  countryCode: string,
): string {
  const zone = fromFis || ZONES[countryCode];

  if (!zone) {
    throw new Error(`No time zone for host country: ${countryCode}`);
  }
  return zone;
}
