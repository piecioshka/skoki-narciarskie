import type { dict } from '../i18n';
import type { rules } from '../i18n/rules';

/** The identity of one page of the site, without language and base path. */
export type Route =
  | { name: 'home' }
  | { name: 'season'; seasonId: string }
  | { name: 'event'; seasonId: string; slug: string }
  | { name: 'event-summary'; seasonId: string; slug: string }
  | { name: 'event-results'; seasonId: string; slug: string; page: string }
  | { name: 'standings'; seasonId: string }
  | { name: 'gallery'; seasonId: string }
  | { name: 'tournaments' }
  | { name: 'tournament'; slug: string }
  | { name: 'hills' }
  | { name: 'hills-compare' }
  | { name: 'hill'; slug: string }
  | { name: 'nations' }
  | { name: 'nation'; nation: string }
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

/** Page path without the base path, e.g. `/2026-2027/wisla/`. */
export function routePath(route: Route): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'season':
      return `/${route.seasonId}/`;
    case 'event':
      return `/${route.seasonId}/${route.slug}/`;
    case 'event-summary':
      return `/${route.seasonId}/${route.slug}/podsumowanie/`;
    case 'event-results':
      return `/${route.seasonId}/${route.slug}/wyniki/${route.page}/`;
    case 'standings':
      return `/${route.seasonId}/klasyfikacja/`;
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
      return '/kraje/';
    case 'nation':
      return `/kraje/${route.nation.toLowerCase()}/`;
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
  /** Key that follows the link, listed in the `?` cheat sheet. */
  shortcut: string;
  /** The section's landing page; the season ones point at the current season. */
  route: (seasonId: string) => Route;
  label: (texts: NavTexts) => string;
  hint: (texts: NavTexts) => string;
}

/** The top bar sections in display order. */
export const NAV: readonly NavEntry[] = [
  {
    section: 'schedule',
    shortcut: 's',
    route: (seasonId) => ({ name: 'season', seasonId }),
    label: ({ dict }) => dict.navSchedule,
    hint: ({ dict }) => dict.shortcuts.schedule,
  },
  {
    section: 'standings',
    shortcut: 'r',
    route: (seasonId) => ({ name: 'standings', seasonId }),
    label: ({ dict }) => dict.navStandings,
    hint: ({ dict }) => dict.shortcutStandings,
  },
  {
    section: 'nations',
    shortcut: 'n',
    route: () => ({ name: 'nations' }),
    label: ({ dict }) => dict.nationsTitle,
    hint: ({ dict }) => dict.shortcutNations,
  },
  {
    section: 'hills',
    shortcut: 'k',
    route: () => ({ name: 'hills' }),
    label: ({ dict }) => dict.navHills,
    hint: ({ dict }) => dict.shortcutHills,
  },
  {
    section: 'tournaments',
    shortcut: 'u',
    route: () => ({ name: 'tournaments' }),
    label: ({ dict }) => dict.navTournaments,
    hint: ({ dict }) => dict.shortcutTournaments,
  },
  {
    section: 'gallery',
    shortcut: 'g',
    route: (seasonId) => ({ name: 'gallery', seasonId }),
    label: ({ dict }) => dict.navGallery,
    hint: ({ dict }) => dict.shortcutGallery,
  },
  {
    section: 'rules',
    shortcut: 'z',
    route: () => ({ name: 'rules' }),
    label: ({ rules }) => rules.nav,
    hint: ({ rules }) => rules.title,
  },
];
