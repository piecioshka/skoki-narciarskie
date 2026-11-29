import { z } from 'zod';
import rawCareers from '../data/careers.json';

// FIS biography data keyed by FIS competitor id, refreshed by `npm run careers`.
const careerSchema = z.object({
  wins: z.number().int().nonnegative(),
  second: z.number().int().nonnegative(),
  third: z.number().int().nonnegative(),
  // ISO date, or only the year when FIS publishes no more.
  birthDate: z
    .string()
    .regex(/^\d{4}(-\d{2}-\d{2})?$/)
    .optional(),
  club: z.string().min(1).optional(),
});

export type Career = z.infer<typeof careerSchema>;

const careers = z.record(z.string(), careerSchema).parse(rawCareers);

/** Career wins and podiums in individual World Cup competitions, birth date and club. */
export function getCareer(fisCompetitorId: number): Career | undefined {
  return careers[String(fisCompetitorId)];
}
