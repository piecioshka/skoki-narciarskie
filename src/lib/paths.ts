import { routePath, withBase, type Route } from './routes';

/** Prefixes an absolute site path with the deployment base path. */
export function url(path: string): string {
  return withBase(import.meta.env.BASE_URL, path);
}

/** The address of a page, with the base path. */
export function routeUrl(route: Route): string {
  return url(routePath(route));
}

export function homePath(): string {
  return routeUrl({ name: 'home' });
}

export function seasonPath(seasonId: string): string {
  return routeUrl({ name: 'season', seasonId });
}

export function eventPath(seasonId: string, slug: string): string {
  return routeUrl({ name: 'event', seasonId, slug });
}

export function eventSummaryPath(seasonId: string, slug: string): string {
  return routeUrl({ name: 'event-summary', seasonId, slug });
}

export function eventResultsPath(
  seasonId: string,
  slug: string,
  page: string,
): string {
  return routeUrl({ name: 'event-results', seasonId, slug, page });
}

export function calendarPath(seasonId: string): string {
  return url(`/${seasonId}/kalendarz.ics`);
}

/** Data of the cards shown over people, fetched by the page script. */
export function peoplePath(): string {
  return url('/osoby.json');
}

export function tournamentsPath(): string {
  return routeUrl({ name: 'tournaments' });
}

export function tournamentPath(slug: string): string {
  return routeUrl({ name: 'tournament', slug });
}

export function hillsPath(): string {
  return routeUrl({ name: 'hills' });
}

export function hillsComparePath(): string {
  return routeUrl({ name: 'hills-compare' });
}

export function hillPath(slug: string): string {
  return routeUrl({ name: 'hill', slug });
}

export function creditsPath(): string {
  return routeUrl({ name: 'credits' });
}

export function nationsPath(): string {
  return routeUrl({ name: 'nations' });
}

export function nationPath(nation: string): string {
  return routeUrl({ name: 'nation', nation });
}

export function countdownPath(): string {
  return routeUrl({ name: 'countdown' });
}

export function notificationsPath(): string {
  return routeUrl({ name: 'notifications' });
}

export function alertsPath(): string {
  return routeUrl({ name: 'alerts' });
}
