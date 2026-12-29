// Parser of the podiums tab of a FIS athlete biography. Runtime imports carry
// the `.ts` extension: the careers script runs this module directly under Node.
import { decodeEntities, htmlToText } from './html-text.ts';

export interface CareerPodiums {
  wins: number;
  second: number;
  third: number;
}

/**
 * Sums the "World Cup Podiums Individual" table: one row per season. An athlete
 * without a World Cup podium gets the table of a lower category in its place
 * ("FIS Cup Podiums Individual"), which does not count.
 */
export function parsePodiums(html: string): CareerPodiums {
  const text = htmlToText(html);
  const table =
    /World Cup Podiums Individual\D*? Position 1 Position 2 Position 3 Podiums((?: \d{4} \d+ \d+ \d+ \d+)*)/.exec(
      text,
    );
  const numbers = (table?.[1] ?? '')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(Number);
  const totals = { wins: 0, second: 0, third: 0 };

  for (let index = 0; index + 4 < numbers.length + 1; index += 5) {
    totals.wins += numbers[index + 1] ?? 0;
    totals.second += numbers[index + 2] ?? 0;
    totals.third += numbers[index + 3] ?? 0;
  }
  return totals;
}

export interface AthleteProfile {
  /** ISO date, or only the year when FIS publishes no more. */
  birthDate: string | null;
  club: string | null;
}

// FIS prints these years, without a day, when it does not know the birth date.
const PLACEHOLDER_YEARS = ['1900', '1970'];

function toBirthDate(
  year: string | undefined,
  month: string | undefined,
  day: string | undefined,
): string | null {
  if (!year) {
    return null;
  }
  if (month && day) {
    return `${year}-${month}-${day}`;
  }

  return PLACEHOLDER_YEARS.includes(year) ? null : year;
}

/** Reads the header of a FIS athlete biography: birth date and club. */
export function parseProfile(html: string): AthleteProfile {
  const birth =
    /id="Birthdate">[\s\S]*?profile-info__value[^>]*>\s*(?:(\d{2})-(\d{2})-)?(\d{4})\s*</.exec(
      html,
    );
  const [, day, month, year] = birth ?? [];
  const club = decodeEntities(
    /athlete-profile__team[^>]*>([^<]*)</.exec(html)?.[1] ?? '',
  ).trim();

  return {
    birthDate: toBirthDate(year, month, day),
    club: club || null,
  };
}
