// Switching between the cups: every page points at its counterpart in the
// other cup, or at the home page of that cup when there is none.
import type { Route } from './routes';
import type { Cup } from './schema';

export const CUPS: readonly Cup[] = ['world-cup', 'continental-cup'];

/** What a cup has pages for. */
export interface CupPages {
  schedule: readonly string[];
  standings: readonly string[];
  nations: readonly string[];
}

export function switchCup(route: Route, cup: Cup, pages: CupPages): Route {
  switch (route.name) {
    case 'standings':
      return pages.standings.includes(route.seasonId)
        ? { ...route, cup }
        : { name: 'home', cup };
    // The cups share no events, so an event leads to the schedule.
    case 'season':
    case 'event':
    case 'event-summary':
    case 'event-results':
      return pages.schedule.includes(route.seasonId)
        ? { name: 'season', seasonId: route.seasonId, cup }
        : { name: 'home', cup };
    case 'nation':
      return pages.nations.includes(route.nation)
        ? { ...route, cup }
        : { name: 'nations', cup };
    case 'nations':
    case 'nations-cup':
      return { name: 'nations', cup };
    default:
      return { name: 'home', cup };
  }
}
