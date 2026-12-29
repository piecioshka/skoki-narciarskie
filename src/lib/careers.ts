import rawCareers from '../data/careers.json';
import { careersSchema, type Career } from './schema';

// Refreshed by `npm run careers`.
const careers = careersSchema.parse(rawCareers);

/** Career wins and podiums in individual World Cup competitions, birth date and club. */
export function getCareer(fisCompetitorId: number): Career | undefined {
  return careers[String(fisCompetitorId)];
}
