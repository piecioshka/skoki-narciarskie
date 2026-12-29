import type { APIRoute } from 'astro';

import { buildCalendar } from '../../../lib/ics';
import { getSeason, getSeasons } from '../../../lib/seasons';

export function getStaticPaths() {
  return getSeasons('continental-cup').map((season) => ({
    params: { season: season.id },
  }));
}

export const GET: APIRoute = ({ params }) => {
  const { season } = params;

  if (!season) {
    return new Response(null, { status: 404 });
  }
  return new Response(
    buildCalendar(getSeason(season, 'continental-cup'), new Date()),
    {
      headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
    },
  );
};
