import { podiumFromResults } from './podium';
import { getResults } from './results';
import {
  seasonSchema,
  type Competition,
  type Cup,
  type Season,
} from './schema';

// One JSON file per season: adding a season means adding a file here.
const files = import.meta.glob(
  ['../data/seasons/*.json', '../data/continental/seasons/*.json'],
  { eager: true, import: 'default' },
);

// Kinds that end without a podium.
const NO_PODIUM: Competition['kind'][] = ['qualification', 'training'];

// A podium missing from the season file comes from the full results, so a
// competition read by `npm run results` shows it like the imported ones.
function withPodium(competition: Competition): Competition {
  if (competition.results.length > 0 || NO_PODIUM.includes(competition.kind)) {
    return competition;
  }
  return {
    ...competition,
    results: podiumFromResults(getResults(competition.fisRaceId)),
  };
}

const seasons: Season[] = Object.values(files)
  .map((raw) => seasonSchema.parse(raw))
  .map((season) => ({
    ...season,
    events: season.events.map((event) => ({
      ...event,
      competitions: event.competitions.map(withPodium),
    })),
  }))
  .sort((a, b) => b.id.localeCompare(a.id));

/** Seasons of one cup, newest first. */
export function getSeasons(cup: Cup = 'world-cup'): Season[] {
  return seasons.filter((season) => season.cup === cup);
}

export function getCurrentSeason(cup: Cup = 'world-cup'): Season {
  const [latest] = getSeasons(cup);

  if (!latest) {
    throw new Error(`No season data found for ${cup}`);
  }
  return latest;
}

export function getSeason(id: string, cup: Cup = 'world-cup'): Season {
  const season = getSeasons(cup).find((item) => item.id === id);

  if (!season) {
    throw new Error(`Unknown season: ${id}`);
  }
  return season;
}

export function formatSeasonLabel(id: string): string {
  return id.replace('-', '/');
}
