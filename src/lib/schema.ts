import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const localTime = z.string().regex(/^\d{2}:\d{2}$/);
// PDF attachments from the FIS event page, labelled as FIS labels them.
const documentsSchema = z.array(
  z.object({ label: z.string().min(1), url: z.url() }),
);

export const competitionSchema = z
  .object({
    // FIS gives no race id to official training, so only training may lack one.
    fisRaceId: z.number().int().positive().nullable(),
    // Race number FIS shows as "Codex"; it names the live scoring page.
    fisCodex: z
      .string()
      .regex(/^\d{4}$/)
      .optional(),
    kind: z.enum([
      'training',
      'qualification',
      'individual',
      'team',
      'super-team',
      'mixed-team',
    ]),
    // Unknown for seasons imported from FIS, which publishes only the hill type.
    hillSize: z.number().int().positive().nullable(),
    hillType: z.enum(['normal', 'large', 'flying']).optional(),
    // Date and time are local to the venue; `time: null` means "not announced".
    date: isoDate,
    time: localTime.nullable(),
    status: z.enum(['scheduled', 'cancelled', 'moved']),
    // Podium of a finished competition; teams have no `name`.
    results: z
      .array(
        z.object({
          rank: z.number().int().positive(),
          name: z.string().min(1).optional(),
          nation: z.string().regex(/^[A-Z]{3}$/),
          fisCompetitorId: z.number().int().positive().optional(),
        }),
      )
      .default([]),
    documents: documentsSchema.optional(),
    // Keys in the season `channels` showing this competition alone; falls back
    // to the event's list when absent.
    channels: z.array(z.string()).optional(),
    // Poles (men and women) on the FIS start list of this competition; empty
    // until FIS publishes it.
    polishAthletes: z
      .array(
        z.object({
          name: z.string().min(1),
          fisCompetitorId: z.number().int().positive(),
          // Start number; team and jumper in team competitions, e.g. "7-4".
          bib: z
            .string()
            .regex(/^\d+(-\d+)?$/)
            .optional(),
        }),
      )
      .default([]),
  })
  .refine((item) => item.fisRaceId !== null || item.kind === 'training', {
    message: 'Only training may have no FIS race id',
  });

export const officialSchema = z.object({
  role: z.enum(['technical-delegate', 'technical-delegate-assistant', 'judge']),
  name: z.string().min(1),
  // FIS three-letter nation code, e.g. GER.
  nation: z.string().regex(/^[A-Z]{3}$/),
});

export const eventSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  type: z.enum(['world-cup', 'world-championships', 'continental-cup']),
  tags: z.array(z.enum(['four-hills', 'ski-flying'])),
  fisEventId: z.number().int().positive(),
  city: z.string().min(1),
  countryCode: z.string().regex(/^[A-Z]{2}$/),
  hillName: z.string().min(1).nullable(),
  timeZone: z.string().min(1),
  // Keys in the season `channels` showing the competitions of this event.
  channels: z.array(z.string()),
  officials: z.array(officialSchema).default([]),
  documents: documentsSchema.optional(),
  competitions: z.array(competitionSchema).min(1),
});

// One way to watch a channel: a streaming service with a link, free
// terrestrial TV, or any cable and satellite operator carrying it.
export const watchOptionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('online'),
    name: z.string().min(1),
    url: z.url(),
    free: z.boolean().default(false),
  }),
  z.object({ type: z.literal('antenna') }),
  z.object({ type: z.literal('pay-tv') }),
]);

export const channelSchema = z.object({
  name: z.string().min(1),
  options: z.array(watchOptionSchema).min(1),
});

export const cupSchema = z.enum(['world-cup', 'continental-cup']);

export const seasonSchema = z
  .object({
    id: z.string().regex(/^\d{4}-\d{4}$/),
    // The season files of the World Cup do not name it.
    cup: cupSchema.default('world-cup'),
    channels: z.record(z.string(), channelSchema).default({}),
    events: z.array(eventSchema).min(1),
  })
  .refine(
    (season) =>
      season.events.every((event) =>
        [
          ...event.channels,
          ...event.competitions.flatMap((item) => item.channels ?? []),
        ].every((id) => id in season.channels),
      ),
    { message: 'Event refers to an unknown channel' },
  );

export type Cup = z.infer<typeof cupSchema>;
export type Competition = z.infer<typeof competitionSchema>;
export type SeasonEvent = z.infer<typeof eventSchema>;
export type Channel = z.infer<typeof channelSchema>;
export type WatchOption = z.infer<typeof watchOptionSchema>;
export type Season = z.infer<typeof seasonSchema>;
export type CompetitionKind = Competition['kind'];
export type EventTag = SeasonEvent['tags'][number];

export const programSchema = z.object({
  file: z.string().min(1),
  receivedAt: isoDate,
  // Slug of the event the sheet covers; null for a whole-season program.
  eventSlug: z.string().nullable(),
  sourceUrl: z.url(),
  description: z.string().min(1),
});

export const standingsRowSchema = z.object({
  rank: z.number().int().positive(),
  // FIS knows a few athletes of old seasons only by the family name.
  givenName: z.string(),
  familyName: z.string().min(1),
  nation: z.string().regex(/^[A-Z]{3}$/),
  points: z.number().int().nonnegative(),
  fisCompetitorId: z.number().int().positive(),
});

export const standingsSchema = z.object({
  season: z.string().regex(/^\d{4}-\d{4}$/),
  // Day the table was fetched from FIS; null until the first fetch with rows.
  updatedAt: isoDate.nullable(),
  sourceUrl: z.url(),
  rows: z.array(standingsRowSchema),
});

export const nationsCupRowSchema = z.object({
  rank: z.number().int().positive(),
  nation: z.string().regex(/^[A-Z]{3}$/),
  points: z.number().int().nonnegative(),
});

// The FIS team classification of a season: points of every athlete of a
// country summed, team competitions included.
export const nationsCupSchema = z.object({
  season: z.string().regex(/^\d{4}-\d{4}$/),
  // Day the table was fetched from FIS; null while FIS has no table.
  updatedAt: isoDate.nullable(),
  sourceUrl: z.url(),
  rows: z.array(nationsCupRowSchema),
});

export const athleteSchema = z.object({
  name: z.string().min(1),
  // Profile page (Wikipedia); omitted when no verified page exists.
  url: z.url().optional(),
});

export const staffSchema = z.object({
  name: z.string().min(1),
  url: z.url().optional(),
  role: z.enum([
    'head-coach',
    'assistant-coach',
    'service-technician',
    'physiotherapist',
    'team-manager',
  ]),
});

const nationTeamsSchema = z.object({
  sourceUrl: z.url(),
  verifiedAt: isoDate,
  teams: z.array(
    z.object({
      id: z.string().min(1),
      // Group name as the federation calls it; without one a generic label
      // ("National team A") is shown.
      name: z.string().min(1).optional(),
      athletes: z.array(athleteSchema).min(1),
      staff: z.array(staffSchema).min(1),
    }),
  ),
});

export const teamsSchema = z.object({
  season: z.string().regex(/^\d{4}-\d{4}$/),
  // Squads keyed by FIS nation code.
  nations: z.record(z.string().regex(/^[A-Z]{3}$/), nationTeamsSchema),
});

export type Official = z.infer<typeof officialSchema>;
export type OfficialRole = Official['role'];
export type Program = z.infer<typeof programSchema>;
export type StandingsRow = z.infer<typeof standingsRowSchema>;
export type Standings = z.infer<typeof standingsSchema>;
export type NationsCupRow = z.infer<typeof nationsCupRowSchema>;
export type NationsCup = z.infer<typeof nationsCupSchema>;
export type StaffMember = z.infer<typeof staffSchema>;
export type StaffRole = StaffMember['role'];
export type NationTeams = z.infer<typeof nationTeamsSchema> & {
  season: string;
};

export const hillSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  // Events are matched by slug, so the data also serves earlier seasons.
  eventSlug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  kPoint: z.number().positive(),
  hillSize: z.number().positive(),
  countryCode: z.string().regex(/^[A-Z]{2}$/),
  city: z.string().min(1),
  lat: z.number().nullable(),
  lon: z.number().nullable(),
  // Official men's record; longer unofficial jumps are mentioned in `facts`.
  record: z
    .object({
      distance: z.number().positive(),
      athlete: z.string().min(1),
      nation: z.string().regex(/^[A-Z]{3}$/),
      date: isoDate,
    })
    .nullable(),
  opened: z.number().int().nullable(),
  lastRebuilt: z.number().int().nullable(),
  capacity: z.number().int().nullable(),
  inrunLength: z.number().positive().nullable(),
  takeoffAngle: z.number().positive().nullable(),
  landingAngle: z.number().positive().nullable(),
  facts: z.array(z.string().min(1)),
  sourceUrl: z.url(),
  // Freely licensed photo from Wikimedia Commons, stored in src/assets/hills.
  photo: z
    .object({
      file: z.string().min(1),
      author: z.string().min(1),
      license: z.string().min(1),
      sourceUrl: z.url(),
    })
    .nullable(),
});

export type Hill = z.infer<typeof hillSchema>;

const localized = z.string().min(1);
const podiumPlace = z.object({
  // Athlete name; omitted when a national team takes the place.
  name: z.string().min(1).optional(),
  // FIS nation code.
  nation: z.string().regex(/^[A-Z]{3}$/),
});

export const tournamentSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  firstEdition: z.number().int(),
  status: z.enum(['active', 'paused', 'ended']),
  // Drawn banner: gradient colors, color of the flight paths and their count.
  banner: z.object({
    from: z.string().regex(/^#[0-9a-f]{6}$/),
    to: z.string().regex(/^#[0-9a-f]{6}$/),
    accent: z.string().regex(/^#[0-9a-f]{6}$/),
    marks: z.number().int().min(1).max(8),
  }),
  // Freely licensed photo (Wikimedia Commons) in src/assets/tournaments;
  // without one the drawn banner is used.
  photo: z
    .object({
      file: z.string().min(1),
      author: z.string().min(1),
      license: z.string().min(1),
      sourceUrl: z.url(),
    })
    .nullable()
    .default(null),
  // Host cities in tournament order.
  hosts: z.array(z.string().min(1)).min(1),
  // Events of a season that belong to the tournament, keyed by season id.
  events: z.record(z.string(), z.array(z.string())),
  description: localized,
  format: localized,
  prize: localized.nullable(),
  statusNote: localized.nullable(),
  winners: z.array(
    z.object({
      edition: z.string().min(1),
      podium: z.array(podiumPlace).min(1).max(3),
      // Second athlete of a shared victory (Four Hills 2005/06).
      coWinner: podiumPlace.optional(),
    }),
  ),
  sourceUrl: z.url(),
});

export type Tournament = z.infer<typeof tournamentSchema>;

// Head coaches of the men's national teams as tenures of whole seasons,
// keyed by FIS nation code.
export const coachesSchema = z.record(
  z.string().regex(/^[A-Z]{3}$/),
  z.array(
    z.object({
      name: z.string().min(1),
      from: z.string().regex(/^\d{4}-\d{4}$/),
      to: z.string().regex(/^\d{4}-\d{4}$/),
      sourceUrl: z.url(),
    }),
  ),
);

// Full results of one competition, parsed from the FIS result PDFs by
// `npm run results` (src/lib/fis-results.ts describes the fields).
const resultJumpSchema = z.object({
  round: z.number().int().positive(),
  // Missing when FIS did not measure it.
  speed: z.number().optional(),
  distance: z.number(),
  marks: z.array(z.number()).length(5),
  judgePoints: z.number(),
  gate: z.number().int(),
  gatePoints: z.number(),
  wind: z.number(),
  windPoints: z.number(),
  points: z.number(),
  rank: z.number().int().positive().optional(),
});

const resultAthleteSchema = z.object({
  rank: z.number().int().positive().nullable(),
  bib: z.number().int().positive(),
  givenName: z.string().min(1),
  familyName: z.string().min(1),
  nation: z.string().regex(/^[A-Z]{3}$/),
  club: z.string().min(1).optional(),
  birthDate: isoDate.optional(),
  jumps: z.array(resultJumpSchema),
  total: z.number(),
  status: z.enum(['ranked', 'disqualified', 'not-started']),
  advanced: z.boolean(),
  note: z.string().optional(),
});

const resultTeamSchema = z.object({
  rank: z.number().int().positive(),
  bib: z.number().int().positive(),
  nation: z.string().regex(/^[A-Z]{3}$/),
  total: z.number(),
  advanced: z.boolean(),
  members: z.array(
    z.object({
      givenName: z.string().min(1),
      familyName: z.string().min(1),
      gender: z.enum(['F', 'M']).optional(),
      jumps: z.array(resultJumpSchema),
    }),
  ),
});

const standingRowSchema = z.object({
  rank: z.number().int().positive(),
  name: z.string().min(1).optional(),
  nation: z.string().regex(/^[A-Z]{3}$/),
  points: z.number().int().nonnegative(),
});

export const competitionResultsSchema = z.object({
  fisRaceId: z.number().int().positive(),
  // The PDF the results come from; a new address means a corrected file.
  sourceUrl: z.url(),
  judges: z.array(
    z.object({
      name: z.string().min(1),
      nation: z.string().regex(/^[A-Z]{3}$/),
    }),
  ),
  // Individual competitions and qualifications.
  athletes: z.array(resultAthleteSchema).optional(),
  // Team, super team and mixed team competitions.
  teams: z.array(resultTeamSchema).optional(),
  // Overall World Cup and Nations Cup after this competition.
  cupStanding: z.array(standingRowSchema).optional(),
  nationsStanding: z.array(standingRowSchema).optional(),
});

// Results of an official training, parsed from the FIS "Results Training" PDF
// by `npm run results` (src/lib/fis-training.ts describes the fields).
export const trainingResultsSchema = z.object({
  // Ties the results to the training, which has no FIS race id.
  sourceUrl: z.url(),
  athletes: z
    .array(
      z.object({
        givenName: z.string(),
        familyName: z.string().min(1),
        nation: z.string().regex(/^[A-Z]{3}$/),
        jumps: z.array(
          z.object({
            round: z.number().int().positive(),
            distance: z.number(),
            points: z.number(),
            rank: z.number().int().positive(),
          }),
        ),
      }),
    )
    .min(1),
});

export type TrainingResults = z.infer<typeof trainingResultsSchema>;
export type CompetitionResults = z.infer<typeof competitionResultsSchema>;
export type ResultAthlete = z.infer<typeof resultAthleteSchema>;
export type ResultTeam = z.infer<typeof resultTeamSchema>;
export type ResultJump = z.infer<typeof resultJumpSchema>;
export type StandingRow = z.infer<typeof standingRowSchema>;

// FIS biography data of the athletes, keyed by FIS competitor id.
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

export const careersSchema = z.record(z.string(), careerSchema);

export type Career = z.infer<typeof careerSchema>;
