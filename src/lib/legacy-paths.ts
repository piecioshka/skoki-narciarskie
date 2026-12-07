// The site used to have a Polish and an English copy under `/pl/` and `/en/`
// with English path segments. The 404 page turns such an old address into
// the Polish one, so links and bookmarks keep working.

const SECTIONS: Record<string, string> = {
  tournaments: 'turnieje',
  hills: 'skocznie',
  nations: 'kraje',
  rules: 'zasady',
  credits: 'zrodla',
  countdown: 'odliczanie',
  notifications: 'powiadomienia',
  alerts: 'alerty',
};

const SEASON_PAGES: Record<string, string> = {
  standings: 'klasyfikacja',
  gallery: 'galeria',
  'nations-cup': 'puchar-narodow',
};

const EVENT_PAGES: Record<string, string> = {
  summary: 'podsumowanie',
  results: 'wyniki',
};

const TOURNAMENTS: Record<string, string> = {
  'four-hills': 'turniej-czterech-skoczni',
  'nordic-tournament': 'turniej-nordycki',
};

const KINDS: Record<string, string> = {
  training: 'trening',
  qualification: 'kwalifikacje',
  individual: 'indywidualny',
  team: 'druzynowy',
  'super-team': 'duety',
  'mixed-team': 'mieszany',
};

const SEASON_ID = /^\d{4}-\d{4}$/;

/** `individual-2026-11-28-round-1` as `indywidualny-2026-11-28-seria-1`. */
function resultPage(slug: string): string {
  const match = /^([a-z-]+?)-(\d{4}-\d{2}-\d{2})(.*)$/.exec(slug);

  if (!match) {
    return slug;
  }
  const [, kind = '', date = '', rest = ''] = match;
  const tail = rest.replace(/^-round-/, '-seria-').replace(/^-no-/, '-nr-');

  return `${KINDS[kind] ?? kind}-${date}${tail}`;
}

function seasonSegments(segments: string[]): string[] {
  const [season = '', page, ...rest] = segments;

  if (page === undefined) {
    return [season];
  }
  if (page === 'polish-team') {
    return ['kraje', 'pol'];
  }
  if (page === 'calendar.ics') {
    return [season, 'kalendarz.ics'];
  }
  const seasonPage = SEASON_PAGES[page];

  if (seasonPage) {
    return [season, seasonPage];
  }
  const [eventPage, resultSlug] = rest;

  if (eventPage === undefined) {
    return [season, page];
  }
  const translated = EVENT_PAGES[eventPage] ?? eventPage;

  return resultSlug === undefined
    ? [season, page, translated]
    : [season, page, translated, resultPage(resultSlug)];
}

function sectionSegments(segments: string[]): string[] {
  const [section = '', slug, ...rest] = segments;
  const translated = SECTIONS[section] ?? section;

  if (slug === undefined) {
    return [translated];
  }
  return section === 'tournaments'
    ? [translated, TOURNAMENTS[slug] ?? slug, ...rest]
    : [translated, slug, ...rest];
}

/**
 * The current address of an old one, without the base path, or undefined
 * when the path is not one of the old language copies.
 */
export function legacyTarget(path: string): string | undefined {
  const match = /^\/(?:pl|en)(\/.*)?$/.exec(path);

  if (!match) {
    return undefined;
  }
  const rest = match[1] ?? '/';
  const segments = rest.split('/').filter(Boolean);
  const [first] = segments;

  if (first === undefined) {
    return '/';
  }
  if (first === 'people.json') {
    return '/osoby.json';
  }
  const target = SEASON_ID.test(first)
    ? seasonSegments(segments)
    : sectionSegments(segments);
  const joined = `/${target.join('/')}`;

  return joined.endsWith('.ics') || joined.endsWith('.json')
    ? joined
    : `${joined}/`;
}
