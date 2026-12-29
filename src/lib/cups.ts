// Switching between the cups: every page points at its counterpart in the
// other cup, or at the home page of that cup when there is none.
import type { Route } from './routes';
import type { Cup } from './schema';

export const CUPS: readonly Cup[] = ['world-cup', 'continental-cup'];

/** Seasons a cup has pages for. */
export interface CupSeasons {
  schedule: readonly string[];
  standings: readonly string[];
}

export function switchCup(route: Route, cup: Cup, seasons: CupSeasons): Route {
  switch (route.name) {
    case 'standings':
      return seasons.standings.includes(route.seasonId)
        ? { ...route, cup }
        : { name: 'home', cup };
    // The cups share no events, so an event leads to the schedule.
    case 'season':
    case 'event':
    case 'event-summary':
    case 'event-results':
      return seasons.schedule.includes(route.seasonId)
        ? { name: 'season', seasonId: route.seasonId, cup }
        : { name: 'home', cup };
    default:
      return { name: 'home', cup };
  }
}
