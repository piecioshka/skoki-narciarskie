import type { dict } from '../i18n';
import type { rules } from '../i18n/rules';
import type { Cup } from './schema';

/**
 * The identity of one page of the site, without the base path. Pages that both
 * cups have carry the cup; without one they belong to the World Cup.
 */
export type Route =
  | { name: 'home'; cup?: Cup }
  | { name: 'season'; seasonId: string; cup?: Cup }
  | { name: 'event'; seasonId: string; slug: string; cup?: Cup }
  | { name: 'event-summary'; seasonId: string; slug: string; cup?: Cup }
  | {
      name: 'event-results';
      seasonId: string;
      slug: string;
      page: string;
      cup?: Cup;
    }
  | { name: 'standings'; seasonId: string; cup?: Cup }
  | { name: 'gallery'; seasonId: string }
  | { name: 'tournaments' }
  | { name: 'tournament'; slug: string }
  | { name: 'hills' }
  | { name: 'hills-compare' }
  | { name: 'hill'; slug: string }
  | { name: 'nations'; cup?: Cup }
  | { name: 'nation'; nation: string; cup?: Cup }
  | { name: 'nations-cup'; seasonId: string }
  | { name: 'rules' }
  | { name: 'credits' }
  | { name: 'countdown' }
  | { name: 'notifications' }
  | { name: 'alerts' };

export type NavSection =
  | 'schedule'
  | 'standings'
  | 'gallery'
  | 'hills'
  | 'nations'
  | 'tournaments'
  | 'rules';

/** What stands before the paths of a cup; the World Cup has the site root. */
const CUP_PREFIX: Record<Cup, string> = {
  'world-cup': '',
  'continental-cup': '/puchar-kontynentalny',
};

export function cupPrefix(cup: Cup = 'world-cup'): string {
  return CUP_PREFIX[cup];
}

/** The cup a page belongs to; pages outside of both cups count as World Cup. */
export function cupOf(route: Route): Cup {
  return ('cup' in route && route.cup) || 'world-cup';
}

/** Page path without the base path, e.g. `/2026-2027/wisla/`. */
export function routePath(route: Route): string {
  switch (route.name) {
    case 'home':
      return `${cupPrefix(route.cup)}/`;
    case 'season':
      return `${cupPrefix(route.cup)}/${route.seasonId}/`;
    case 'event':
      return `${cupPrefix(route.cup)}/${route.seasonId}/${route.slug}/`;
    case 'event-summary':
      return `${cupPrefix(route.cup)}/${route.seasonId}/${route.slug}/podsumowanie/`;
    case 'event-results':
      return `${cupPrefix(route.cup)}/${route.seasonId}/${route.slug}/wyniki/${route.page}/`;
    case 'standings':
      return `${cupPrefix(route.cup)}/${route.seasonId}/klasyfikacja/`;
    case 'gallery':
      return `/${route.seasonId}/galeria/`;
    case 'tournaments':
      return '/turnieje/';
    case 'tournament':
      return `/turnieje/${route.slug}/`;
    case 'hills':
      return '/skocznie/';
    case 'hills-compare':
      return '/skocznie/porownanie/';
    case 'hill':
      return `/skocznie/${route.slug}/`;
    case 'nations':
      return `${cupPrefix(route.cup)}/kraje/`;
    case 'nation':
      return `${cupPrefix(route.cup)}/kraje/${route.nation.toLowerCase()}/`;
    case 'nations-cup':
      return `/${route.seasonId}/puchar-narodow/`;
    case 'rules':
      return '/zasady/';
    case 'credits':
      return '/zrodla/';
    case 'countdown':
      return '/odliczanie/';
    case 'notifications':
      return '/powiadomienia/';
    case 'alerts':
      return '/alerty/';
  }
}

/**
 * The nav section a page belongs to; home, credits, countdown, notifications
 * and alerts have none.
 */
export function sectionOf(route: Route): NavSection | undefined {
  switch (route.name) {
    case 'season':
    case 'event':
    case 'event-summary':
    case 'event-results':
      return 'schedule';
    case 'standings':
    case 'gallery':
    case 'tournaments':
    case 'hills':
    case 'nations':
    case 'rules':
      return route.name;
    case 'tournament':
      return 'tournaments';
    case 'hill':
    case 'hills-compare':
      return 'hills';
    case 'nation':
    case 'nations-cup':
      return 'nations';
    case 'home':
    case 'credits':
    case 'countdown':
    case 'notifications':
    case 'alerts':
      return undefined;
  }
}

/** Prefixes an absolute site path with a base such as `/` or `/repo/`. */
export function withBase(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/$/, '')}${path}`;
}

interface NavTexts {
  dict: typeof dict;
  rules: typeof rules;
}

interface NavEntry {
  section: NavSection;
  /** The cups that have the section; without the field both do. */
  cups?: readonly Cup[];
  /** Key that follows the link, listed in the `?` cheat sheet. */
  shortcut: string;
  /**
   * The section's landing page; the season ones point at the current season.
   * Sections of both cups stay in the cup of the page.
   */
  route: (seasonId: string, cup?: Cup) => Route;
  label: (texts: NavTexts) => string;
  hint: (texts: NavTexts) => string;
}

const WORLD_CUP_ONLY: readonly Cup[] = ['world-cup'];

/** The top bar sections in display order. */
export const NAV: readonly NavEntry[] = [
  {
    section: 'schedule',
    shortcut: 's',
    route: (seasonId, cup) => ({
      name: 'season',
      seasonId,
      ...(cup && { cup }),
    }),
    label: ({ dict }) => dict.navSchedule,
    hint: ({ dict }) => dict.shortcuts.schedule,
  },
  {
    section: 'standings',
    shortcut: 'r',
    route: (seasonId, cup) => ({
      name: 'standings',
      seasonId,
      ...(cup && { cup }),
    }),
    label: ({ dict }) => dict.navStandings,
    hint: ({ dict }) => dict.shortcutStandings,
  },
  {
    section: 'nations',
    shortcut: 'n',
    route: (_seasonId, cup) => ({ name: 'nations', ...(cup && { cup }) }),
    label: ({ dict }) => dict.nationsTitle,
    hint: ({ dict }) => dict.shortcutNations,
  },
  {
    section: 'hills',
    cups: WORLD_CUP_ONLY,
    shortcut: 'k',
    route: () => ({ name: 'hills' }),
    label: ({ dict }) => dict.navHills,
    hint: ({ dict }) => dict.shortcutHills,
  },
  {
    section: 'tournaments',
    cups: WORLD_CUP_ONLY,
    shortcut: 'u',
    route: () => ({ name: 'tournaments' }),
    label: ({ dict }) => dict.navTournaments,
    hint: ({ dict }) => dict.shortcutTournaments,
  },
  {
    section: 'gallery',
    cups: WORLD_CUP_ONLY,
    shortcut: 'g',
    route: (seasonId) => ({ name: 'gallery', seasonId }),
    label: ({ dict }) => dict.navGallery,
    hint: ({ dict }) => dict.shortcutGallery,
  },
  {
    section: 'rules',
    cups: WORLD_CUP_ONLY,
    shortcut: 'z',
    route: () => ({ name: 'rules' }),
    label: ({ rules }) => rules.nav,
    hint: ({ rules }) => rules.title,
  },
];

/** The sections a cup has: a link never leads out of the chosen cup. */
export function navOf(cup: Cup): readonly NavEntry[] {
  return NAV.filter((entry) => entry.cups?.includes(cup) ?? true);
}
