// Parsers of the FIS result PDFs ("Official Results", "Qualification
// Results", "World Cup Standing", "Nations Cup Standing") after `pdftotext
// -layout`. The layout tool moves the rank, the name and the jumps of one
// athlete between lines from page to page, so the parsers look for tokens
// inside the block of an athlete instead of fixed columns. No imports on
// purpose: the results script runs this module directly under Node.

export interface ResultJump {
  round: number;
  /** Inrun speed in km/h; FIS leaves it out when it was not measured. */
  speed?: number;
  distance: number;
  /** Marks of the five judges, A to E. */
  marks: number[];
  /** The three counted marks summed. */
  judgePoints: number;
  gate: number;
  gatePoints: number;
  /** Tangential wind in m/s; positive is head wind. */
  wind: number;
  windPoints: number;
  points: number;
  /** Place in the round; absent in a qualification. */
  rank?: number;
}

export type ResultStatus = 'ranked' | 'disqualified' | 'not-started';

export interface ResultAthlete {
  /** Null for a disqualified athlete or one who did not start. */
  rank: number | null;
  bib: number;
  givenName: string;
  familyName: string;
  nation: string;
  club?: string;
  birthDate?: string;
  jumps: ResultJump[];
  total: number;
  status: ResultStatus;
  /**
   * False below the "Not Qualified" line: no final round in a competition,
   * no start in the competition after a qualification.
   */
  advanced: boolean;
  /** Reason of a disqualification, as FIS prints it. */
  note?: string;
}

export interface ResultTeamMember {
  givenName: string;
  familyName: string;
  /** Present in mixed team competitions. */
  gender?: 'F' | 'M';
  jumps: ResultJump[];
}

export interface ResultTeam {
  rank: number;
  bib: number;
  nation: string;
  total: number;
  advanced: boolean;
  members: ResultTeamMember[];
}

export interface ResultJudge {
  name: string;
  nation: string;
}

export interface StandingRow {
  rank: number;
  /** Athlete as "Given Family"; absent in a Nations Cup standing. */
  name?: string;
  nation: string;
  points: number;
}

const MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];
const FAMILY = String.raw`[A-Z][A-Z'-]*(?: [A-Z][A-Z'-]*)*`;
const GIVEN = String.raw`[A-Z][a-z'-]+(?:[ -][A-Z][a-z'-]+)*`;
const NAME_LINE = new RegExp(
  String.raw`(?:^|\s)(\d{1,3})\s{1,6}(${FAMILY}) (${GIVEN})(?=\s|$)`,
);
const MEMBER_LINE = new RegExp(
  String.raw`(?:^|\s)\d{1,2}-\d\s+(${FAMILY}) (${GIVEN})(?:\s+\((F|M)\))?`,
);
const TEAM_LINE = /^\s*(\d{1,2})\.\s+(\d{1,2})\s+([A-Z]{3}) - .*?(\d+\.\d)\s*$/;
// The Continental Cup prints the name above the line with the rank and the bib.
const BARE_NAME_LINE = new RegExp(
  String.raw`^\s+(${FAMILY})( ${GIVEN})?(?=\s+[A-Z]{3}\s)`,
);
const CAPITAL_NAME =
  /^(\s*(?:\d{1,3}\.\s+)?\d{1,3}\s+[A-Z][A-Z'-]* )([A-Z][A-Z'-]+)(?=\s{2,}|\s[A-Z]{3}\s)/;
const RANK_AND_BIB_LINE = /^\s*(\d{1,3})\.\s+(\d{1,3})\s*$/;
const DATE = new RegExp(String.raw`(\d{1,2}) (${MONTHS.join('|')}) (\d{4})`);
// Speed, distance, distance points, five marks, judge points, gate; the gate
// may be printed as "©10→09" or "6➔©5" when the coach lowered it,
// and a distance as "*121.0".
const JUMP = new RegExp(
  String.raw`(?:(\d{2,3}\.\d)\s+)?\*?(\d{2,3}\.\d)\s+(-?\d{1,3}\.\d)\s+` +
    String.raw`(\d{1,2}\.\d)\s+(\d{1,2}\.\d)\s+(\d{1,2}\.\d)\s+(\d{1,2}\.\d)\s+(\d{1,2}\.\d)\s+` +
    String.raw`(\d{1,2}\.\d)\s+(?:©?\d+[→➔]©?)?(\d{1,2})\s+(.*)$`,
);

function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^|[ '-])([a-z])/g, (_match, lead: string, letter: string) => {
      return lead + letter.toUpperCase();
    });
}

function toIsoDate(match: RegExpExecArray): string {
  const [, day = '', month = '', year = ''] = match;
  const monthNumber = String(MONTHS.indexOf(month) + 1).padStart(2, '0');

  return `${year}-${monthNumber}-${day.padStart(2, '0')}`;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** A jump printed on the line, or nothing when the line holds none. */
function parseJump(line: string): Omit<ResultJump, 'round'> | undefined {
  const match = JUMP.exec(line);

  if (!match) {
    return undefined;
  }

  const speed = match[1] === undefined ? undefined : Number(match[1]);
  const numbers = match.slice(1, 11).map(Number);
  const [, distance = 0, , a = 0, b = 0, c = 0, d = 0, e = 0] = numbers;
  const rest = (match[11] ?? '').trim().split(/\s+/);
  const last = rest[rest.length - 1] ?? '';
  // A competition ends the line with the place in the round ("=14.").
  const rank = /^=?\d+\.$/.test(last)
    ? Number(last.replace(/[=.]/g, ''))
    : undefined;
  const values = (rank === undefined ? rest : rest.slice(0, -1)).map(Number);

  // Gate points are printed only when the gate differs from the base one.
  if (values.length < 3 || values.some(Number.isNaN)) {
    return undefined;
  }

  const [points = 0, windPoints = 0, wind = 0, gatePoints = 0] = [
    ...values,
  ].reverse();

  return {
    ...(speed === undefined ? {} : { speed }),
    distance,
    marks: [a, b, c, d, e],
    judgePoints: numbers[8] ?? 0,
    gate: numbers[9] ?? 0,
    gatePoints,
    wind,
    windPoints,
    points,
    ...(rank === undefined ? {} : { rank }),
  };
}

// "19 SEP 2026 / Stams (AUT) / 371": a date that belongs to no athlete.
const PAGE_FOOTER = new RegExp(String.raw`^\s*${DATE.source} / `);
const JURY_HEADING = /FIS Race Committee|Jury \/ Competition Management/;

type Section = 'ranked' | 'out' | 'disqualified' | 'not-started';

function sectionOf(line: string): Section | undefined {
  const text = line.trim().toLowerCase();

  if (/^not qualified/.test(text)) {
    return 'out';
  }
  if (/^disqualified/.test(text)) {
    return 'disqualified';
  }
  if (/^(did not start|not permitted to start)/.test(text)) {
    return 'not-started';
  }
  return undefined;
}

/** Lines of the result tables alone, without page headers and footers. */
function tableLines(text: string): string[] {
  const lines: string[] = [];
  let inTable = false;

  for (const line of text.split('\n')) {
    if (/^\s*CLUB\b.*\[km\/h\]/.test(line)) {
      inTable = true;
    } else if (
      /FIS (CONTINENTAL CUP )?SKI JUMPING|Data Service by|report created/i.test(
        line,
      ) ||
      PAGE_FOOTER.test(line)
    ) {
      // Footer of a page, or the header of the next one.
      inTable = false;
    } else if (JURY_HEADING.test(line) || /^\s*Statistics\b/.test(line)) {
      break;
    } else if (inTable && /^\s*(Official )?Results\s*$/.test(line)) {
      inTable = false;
    } else if (inTable) {
      lines.push(line);
    } else if (sectionOf(line)) {
      // The last page may open with a section, without a column header.
      inTable = true;
      lines.push(line);
    } else if (
      /^\s*(\d{1,2}\.\s+\d|\d{1,2}-\d\s|\s*not qualified)/i.test(line)
    ) {
      // A following page of a team result has no column header.
      inTable = true;
      lines.push(line);
    }
  }
  return lines;
}

interface Block {
  section: Section;
  lines: string[];
}

/**
 * Moves the bib in front of the name, where the World Cup has it, and splits a
 * name FIS typed all in capitals ("YAMAMOTO RYOTA").
 */
function withBibsAtNames(lines: string[]): string[] {
  const result = [...lines];

  lines.forEach((line, index) => {
    const place = RANK_AND_BIB_LINE.exec(lines[index + 1] ?? '');
    const name = BARE_NAME_LINE.exec(line);

    if (place && name) {
      result[index] = `${place[2]} ${line.trim()}`;
      result[index + 1] = `${place[1]}. `;
    }
  });
  return result.map((line) =>
    line.replace(CAPITAL_NAME, (_match, lead: string, given: string) => {
      return lead + toTitleCase(given);
    }),
  );
}

function athleteBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let section: Section = 'ranked';

  for (const line of withBibsAtNames(tableLines(text))) {
    const next = sectionOf(line);

    if (next) {
      section = next;
    } else if (NAME_LINE.test(line)) {
      blocks.push({ section, lines: [line] });
    } else {
      blocks[blocks.length - 1]?.lines.push(line);
    }
  }
  return blocks;
}

function parseAthlete(block: Block): ResultAthlete | undefined {
  const [first = ''] = block.lines;
  const name = NAME_LINE.exec(first);

  if (!name) {
    return undefined;
  }

  const afterName = [
    first.slice(name.index + name[0].length),
    ...block.lines.slice(1),
  ];
  const nation = /(?:^|\s)([A-Z]{3})(?=\s|$)/.exec(afterName.join('\n'))?.[1];
  const rankLine = block.lines.find((line) => /^\s*\d{1,3}\.\s/.test(line));
  const rank = rankLine ? Number(/^\s*(\d{1,3})\./.exec(rankLine)?.[1]) : null;
  const dateLine = block.lines.find((line) => DATE.test(line));
  const date = dateLine ? DATE.exec(dateLine) : null;
  const club = dateLine
    ?.slice(0, date?.index)
    .replace(/^\s*\d{1,3}\.\s/, '')
    .trim();
  const jumps = block.lines.flatMap((line, index) => {
    // On the first line the jump follows the name and the nation.
    const jump = parseJump(index === 0 ? (afterName[0] ?? '') : line);

    return jump ? [jump] : [];
  });
  const ranked = block.section === 'ranked' || block.section === 'out';

  if (!nation || (ranked && (rank === null || jumps.length === 0))) {
    return undefined;
  }
  return {
    rank: ranked ? rank : null,
    bib: Number(name[1]),
    givenName: name[3] ?? '',
    familyName: toTitleCase(name[2] ?? ''),
    nation,
    ...(club ? { club } : {}),
    ...(date ? { birthDate: toIsoDate(date) } : {}),
    jumps: jumps.map((jump, index) => ({ round: index + 1, ...jump })),
    total: round1(jumps.reduce((sum, jump) => sum + jump.points, 0)),
    status:
      block.section === 'disqualified'
        ? 'disqualified'
        : block.section === 'not-started'
          ? 'not-started'
          : 'ranked',
    advanced: block.section === 'ranked',
    ...(block.section === 'disqualified'
      ? {
          note: afterName
            .join(' ')
            .replace(new RegExp(String.raw`^\s*${nation}\s*`), '')
            .replace(/\s+/g, ' ')
            .trim(),
        }
      : {}),
  };
}

/** Athletes of an individual competition or a qualification, best first. */
export function parseIndividualResults(text: string): ResultAthlete[] {
  return athleteBlocks(text).flatMap((block) => {
    const athlete = parseAthlete(block);

    return athlete ? [athlete] : [];
  });
}

/** Teams of a team or mixed team competition, best first. */
export function parseTeamResults(text: string): ResultTeam[] {
  const teams: ResultTeam[] = [];
  let advanced = true;
  // A finalist has the first jump above the name and the second below it.
  let pending: Omit<ResultJump, 'round'> | undefined;
  let awaiting: ResultTeamMember | undefined;

  for (const line of tableLines(text)) {
    const team = TEAM_LINE.exec(line);
    const member = MEMBER_LINE.exec(line);
    const jump = parseJump(line);

    if (sectionOf(line) === 'out') {
      advanced = false;
    } else if (team) {
      teams.push({
        rank: Number(team[1]),
        bib: Number(team[2]),
        nation: team[3] ?? '',
        total: Number(team[4]),
        advanced,
        members: [],
      });
      pending = undefined;
      awaiting = undefined;
    } else if (member) {
      const first = jump ?? pending;
      const entry: ResultTeamMember = {
        givenName: member[2] ?? '',
        familyName: toTitleCase(member[1] ?? ''),
        ...(member[3] === 'F' || member[3] === 'M'
          ? { gender: member[3] }
          : {}),
        jumps: first ? [{ round: 1, ...first }] : [],
      };

      teams[teams.length - 1]?.members.push(entry);
      awaiting = jump ? undefined : entry;
      pending = undefined;
    } else if (jump && awaiting) {
      awaiting.jumps.push({ round: awaiting.jumps.length + 1, ...jump });
      awaiting = undefined;
    } else if (jump) {
      pending = jump;
    }
  }
  return teams;
}

/** The five judges, A to E. */
export function parseJudges(text: string): ResultJudge[] {
  const judges: ResultJudge[] = [];
  const start = text.search(JURY_HEADING);
  const pattern = new RegExp(
    String.raw`\s([A-E])\s{2,}(${FAMILY}) (${GIVEN}) \(([A-Z]{3})\)`,
    'g',
  );

  for (const match of text.slice(Math.max(start, 0)).matchAll(pattern)) {
    if (judges.length < 5) {
      judges.push({
        name: `${match[3]} ${toTitleCase(match[2] ?? '')}`,
        nation: match[4] ?? '',
      });
    }
  }
  return judges;
}

/** Rows of a "Nations Cup Standing" PDF: the total follows the nation code. */
export function parseNationsStanding(text: string): StandingRow[] {
  return [
    ...text.matchAll(
      /(\d{1,2})\.\s+[A-Z][A-Za-z .]+?\s{2,}([A-Z]{3})\s+(\d+)/g,
    ),
  ].map((match) => ({
    rank: Number(match[1]),
    nation: match[2] ?? '',
    points: Number(match[3]),
  }));
}

/** Rows of a "World Cup Standing" PDF: the total is on the line above the name. */
export function parseCupStanding(text: string): StandingRow[] {
  const rows: StandingRow[] = [];
  const lines = text.split('\n');
  const pattern = new RegExp(
    String.raw`(\d{1,3})\.\s+(${FAMILY}) (${GIVEN})\s+([A-Z]{3})(?=\s|$)`,
  );

  lines.forEach((line, index) => {
    const match = pattern.exec(line);
    const points = /^\s*(\d+)(?=\s|$)/.exec(lines[index - 1] ?? '')?.[1];

    if (match && points !== undefined) {
      rows.push({
        rank: Number(match[1]),
        name: `${match[3]} ${toTitleCase(match[2] ?? '')}`,
        nation: match[4] ?? '',
        points: Number(points),
      });
    }
  });
  return rows;
}
