// Decisions of the Continental Cup import, apart from its requests. Runtime
// imports carry the `.ts` extension: the script runs this module directly
// under Node, outside of the Astro build.
import type { Competition, SeasonEvent } from './schema';

// FIS writes some hosts in ASCII, with a typo or with the name of the hill.
const CITIES: Record<string, string> = {
  'Brotterode-Trusetal': 'Brotterode',
  Chaikovskiy: 'Chaikovsky',
  Frenstat: 'Frenštát',
  'Frenstat od Radhostem': 'Frenštát',
  'Kuopio, Puijo': 'Kuopio',
  'Lake Placid, NY/ORDA': 'Lake Placid',
  'Lake Placid/ORDA': 'Lake Placid',
  Rasnov: 'Râșnov',
  'Sapporo Okurayama': 'Sapporo',
  'Sapporo Okuraymama': 'Sapporo',
  Wisla: 'Wisła',
  'Zhangjiakou National Ski Jumping Ceter': 'Zhangjiakou',
};

/**
 * Polish spelling of athletes who are in no squad file; FIS writes names in
 * plain ASCII.
 */
export const POLISH_NAMES: readonly string[] = [
  'Andrzej Stękała',
  'Bartosz Czyż',
  'Damian Skupień',
  'Jarosław Krzak',
  'Klemens Murańka',
  'Marcin Wróbel',
  'Przemysław Kantyka',
  'Wiktor Pękala',
];

// FIS gives Iron Mountain the zone of Detroit, but the town is on Central Time.
const TIME_ZONES: Record<string, string> = {
  'Iron Mountain': 'America/Menominee',
};

/** Days after an event in which FIS may still correct its results. */
const SETTLE_DAYS = 3;

/** "Iron Mountain, MI" as "Iron Mountain", "Wisla" as "Wisła". */
export function cleanCity(raw: string): string {
  const city = raw.replace(/, [A-Z]{2}$/, '').trim();

  return CITIES[city] ?? city;
}

/** Time zone of a host city, when the one from FIS is wrong. */
export function cityTimeZone(city: string): string | undefined {
  return TIME_ZONES[city];
}

/** Whether an event is over and complete, so it needs no more requests. */
export function isSettled(event: SeasonEvent, today: string): boolean {
  const limit = new Date(`${today}T00:00:00Z`);

  limit.setUTCDate(limit.getUTCDate() - SETTLE_DAYS);

  const lastDay = limit.toISOString().slice(0, 10);

  return event.competitions.every(
    (item) =>
      item.date < lastDay &&
      (item.status !== 'scheduled' || item.results.length > 0),
  );
}

/** A fresh competition; what FIS stopped showing for a while is kept. */
export function mergeCompetition(
  fresh: Competition,
  stored: Competition | undefined,
): Competition {
  if (!stored || fresh.status === 'cancelled') {
    return fresh;
  }
  return {
    ...fresh,
    results: fresh.results.length > 0 ? fresh.results : stored.results,
    polishAthletes:
      fresh.polishAthletes.length > 0
        ? fresh.polishAthletes
        : stored.polishAthletes,
  };
}
