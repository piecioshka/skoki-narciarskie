// It has no imports on purpose: the refresh scripts run it directly under
// Node, outside of the Astro build.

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
