import type { ImageMetadata } from 'astro';
import { z } from 'zod';
import rawAvatars from '../data/avatars.json';
import rawPeople from '../data/people.json';
import { getCareer } from './careers';

// Portraits of athletes and coaches from Wikimedia Commons, keyed by the
// person's name without diacritics (FIS spells names in plain ASCII).
const avatarSchema = z.record(
  z.string(),
  z.object({
    file: z.string().min(1),
    author: z.string().min(1),
    license: z.string().min(1),
    sourceUrl: z.url(),
  }),
);
const avatars = avatarSchema.parse(rawAvatars);
// Birth dates from Wikidata, under the same keys: of people without a FIS
// biography in the data (coaches, staff, tournament winners of the past) and
// of athletes for whom FIS publishes only the year.
const birthDates = z
  .record(
    z.string(),
    z.object({ birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
  )
  .parse(rawPeople);
const images = import.meta.glob<ImageMetadata>(
  '../assets/people/*.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default' },
);

/** Folds a name to the key used in avatars.json: "Piotr Żyła" -> "piotr zyla". */
export function toPersonKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Folds the transliterations of one name to the same key: FIS writes "Hoerl"
 * and "Haare" where other sources have "Hörl" and "Håre".
 */
export function toLooseKey(key: string): string {
  return key.replace(/ae|oe|ue|aa/g, (pair) => pair.charAt(0));
}

const avatarsByLooseKey = new Map(
  Object.entries(avatars).map(([key, avatar]) => [toLooseKey(key), avatar]),
);

export function getAvatar(name: string): ImageMetadata | undefined {
  const key = toPersonKey(name);
  const avatar = avatars[key] ?? avatarsByLooseKey.get(toLooseKey(key));

  return avatar ? images[`../assets/people/${avatar.file}`] : undefined;
}

const birthDatesByLooseKey = new Map(
  Object.entries(birthDates).map(([key, person]) => [toLooseKey(key), person]),
);

/** Birth date from Wikidata, for people the FIS data does not cover. */
export function getKnownBirthDate(name: string): string | undefined {
  const key = toPersonKey(name);

  return (birthDates[key] ?? birthDatesByLooseKey.get(toLooseKey(key)))
    ?.birthDate;
}

/**
 * Birth date of a person: an ISO date, or only the year when no source has
 * more. FIS gives most athletes only the year, so a full date wins.
 */
export function getBirthDate(
  name: string,
  fisCompetitorId?: number,
): string | undefined {
  const fisDate =
    fisCompetitorId === undefined
      ? undefined
      : getCareer(fisCompetitorId)?.birthDate;

  return fisDate && fisDate.length > 4
    ? fisDate
    : (getKnownBirthDate(name) ?? fisDate);
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getAvatarCredits() {
  return Object.entries(avatars).map(([key, avatar]) => ({
    subject: key.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()),
    ...avatar,
  }));
}
