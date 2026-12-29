import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  parseCupStanding,
  parseIndividualResults,
  parseJudges,
  parseNationsStanding,
  parseTeamResults,
} from './fis-results';

// Excerpts of real FIS PDFs after `pdftotext -layout`.
function fixture(name: string): string {
  return readFileSync(new URL(`fixtures/${name}.txt`, import.meta.url), 'utf8');
}

describe('parseIndividualResults', () => {
  const athletes = parseIndividualResults(fixture('fis-results-individual'));

  it('reads an athlete with both jumps', () => {
    expect(athletes[0]).toEqual({
      rank: 1,
      bib: 6,
      givenName: 'Stephan',
      familyName: 'Embacher',
      nation: 'AUT',
      club: 'Kitzbueheler Ski Club - KSC',
      birthDate: '2006-01-12',
      jumps: [
        {
          round: 1,
          speed: 84.9,
          distance: 145,
          marks: [18.5, 18.5, 19, 18.5, 18.5],
          judgePoints: 55.5,
          gate: 8,
          gatePoints: 10.8,
          wind: 1.23,
          windPoints: -14.4,
          points: 156.9,
          rank: 1,
        },
        {
          round: 2,
          speed: 84.5,
          distance: 143,
          marks: [18, 18.5, 18, 18, 18],
          judgePoints: 54,
          gate: 8,
          gatePoints: 5.4,
          wind: 1.1,
          windPoints: -12.9,
          points: 147.9,
          rank: 1,
        },
      ],
      total: 304.8,
      status: 'ranked',
      advanced: true,
    });
  });

  it('reads the one-jump rows in every layout the PDF uses', () => {
    expect(
      athletes
        .filter((athlete) => !athlete.advanced && athlete.status === 'ranked')
        .map((athlete) => [
          athlete.rank,
          athlete.familyName,
          athlete.nation,
          athlete.total,
          athlete.jumps[0]?.gatePoints,
          athlete.birthDate,
        ]),
    ).toEqual([
      [31, 'Imhof', 'SUI', 124.2, 0, '2003-11-19'],
      [32, 'Foubert', 'FRA', 123.3, 0, '2002-08-17'],
      [33, 'Raimund', 'GER', 122.9, 5.3, '2000-06-23'],
    ]);
  });

  it('keeps a disqualified athlete with the reason', () => {
    expect(athletes.at(-1)).toMatchObject({
      rank: null,
      familyName: 'Loher',
      nation: 'USA',
      status: 'disqualified',
      jumps: [],
      note: expect.stringMatching(/ - Ski too long$/),
    });
  });

  it('marks who did not get through a qualification', () => {
    const rows = parseIndividualResults(fixture('fis-results-qualification'));

    expect(
      rows.map((row) => [row.rank, row.familyName, row.total, row.advanced]),
    ).toEqual([
      [1, 'Lindvik', 169.5, true],
      [51, 'Bayer', 112.3, false],
      [52, 'Oblak', 111.4, false],
    ]);
    // A qualification prints no place in the round.
    expect(rows[0]?.jumps[0]?.rank).toBeUndefined();
  });

  it('reads a jump without the inrun speed', () => {
    const [athlete] = parseIndividualResults(
      [
        ' CLUB     DATE OF BIRTH    [km/h]    [m]',
        '     11 AIGNER Clemens',
        '        AUT   89.9   132.0  81.6  18.5  18.5  18.5  18.5  18.5  55.5  14   -0.30  4.9  142.0   9.',
        ' 10.    SV Innsbruck-Bergisel-Tirol    2 FEB 1993    130.0  78.0  18.5  18.5  18.5  18.5  18.5  55.5  14   -0.46  7.5  141.0  10.',
      ].join('\n'),
    );

    expect(athlete).toMatchObject({ rank: 10, bib: 11, total: 283 });
    expect(athlete?.jumps[1]).toMatchObject({ distance: 130, points: 141 });
    expect(athlete?.jumps[1]?.speed).toBeUndefined();
  });

  it('gives nothing for a text without a results table', () => {
    expect(parseIndividualResults('Start List')).toEqual([]);
  });
});

describe('parseIndividualResults of the Continental Cup', () => {
  const athletes = parseIndividualResults(fixture('fis-results-continental'));

  it('takes the bib and the rank from the line below the name', () => {
    expect(athletes[0]).toMatchObject({
      rank: 6,
      bib: 56,
      givenName: 'Markus',
      familyName: 'Mueller',
      nation: 'AUT',
      club: 'SG Klagenfurt',
      birthDate: '2002-07-17',
      total: 232.1,
      advanced: true,
    });
    // The coach lowered the gate for the second jump: "6➔©5".
    expect(athletes[0]?.jumps.map(({ gate, rank }) => [gate, rank])).toEqual([
      [5, 10],
      [5, 7],
    ]);
  });

  it('reads a jump with a fall, printed as "*121.0"', () => {
    expect(athletes[1]).toMatchObject({ familyName: 'Kahofer', total: 197 });
    expect(athletes[1]?.jumps.map(({ distance }) => distance)).toEqual([
      130.5, 121,
    ]);
  });

  it('reads a long name that touches the nation', () => {
    expect(athletes[2]).toMatchObject({
      rank: 44,
      givenName: 'Odd Harald',
      familyName: 'Svenningsen-Fjeld',
      nation: 'NOR',
      advanced: false,
    });
  });

  it('reads who is out, also from a page without a table header', () => {
    expect(
      athletes
        .slice(3)
        .map(({ bib, givenName, familyName, status }) => [
          bib,
          `${givenName} ${familyName}`,
          status,
        ]),
    ).toEqual([
      [3, 'Felix Trunz', 'disqualified'],
      [25, 'Yanick Wasser', 'disqualified'],
      [28, 'Daniil Kalinkin', 'disqualified'],
      [29, 'Qiwu Song', 'disqualified'],
      [44, 'Ryota Yamamoto', 'disqualified'],
      [33, 'Wanshan Cai', 'not-started'],
      [10, 'Zakhir Dzhafarov', 'not-started'],
    ]);
    // The date in the page footer is nobody's birthday.
    expect(athletes.slice(3).some(({ birthDate }) => birthDate)).toBe(false);
  });
});

describe('parseTeamResults', () => {
  const teams = parseTeamResults(fixture('fis-results-team'));

  it('reads a finalist with two jumps of every member', () => {
    expect(teams[0]).toMatchObject({
      rank: 1,
      bib: 9,
      nation: 'NOR',
      total: 1012.4,
      advanced: true,
    });
    expect(
      teams[0]?.members.map((member) => [
        member.familyName,
        member.gender,
        member.jumps.map((jump) => jump.points),
      ]),
    ).toEqual([
      ['Hansen', 'F', [131.8, 117.8]],
      ['Sundal', 'M', [127.9, 150.3]],
      ['Kvandal', 'F', [92.2, 112.2]],
      ['Lindvik', 'M', [130.6, 149.6]],
    ]);
  });

  it('reads a lowered gate printed as "©10→09"', () => {
    expect(teams[0]?.members[2]?.jumps[0]).toMatchObject({
      gate: 9,
      gatePoints: 6,
    });
  });

  it('reads a team that missed the final round', () => {
    const china = teams.find((team) => team.nation === 'CHN');

    expect(china).toMatchObject({ rank: 9, total: 256.3, advanced: false });
    expect(china?.members.map((member) => member.jumps.length)).toEqual([
      1, 1, 1, 1,
    ]);
  });
});

describe('parseJudges', () => {
  it('lists the five judges in order', () => {
    expect(parseJudges(fixture('fis-results-individual'))).toEqual([
      { name: 'Wolfgang Perktold', nation: 'AUT' },
      { name: 'Pirjo Karjalainen', nation: 'FIN' },
      { name: 'Masaki Oda', nation: 'JPN' },
      { name: 'Andrzej Galica', nation: 'POL' },
      { name: 'Kristi Loit', nation: 'EST' },
    ]);
  });
});

describe('standings', () => {
  it('reads the totals of the Nations Cup', () => {
    expect(parseNationsStanding(fixture('fis-nations-standing'))).toEqual([
      { rank: 1, nation: 'AUT', points: 959 },
      { rank: 2, nation: 'NOR', points: 735 },
      { rank: 3, nation: 'JPN', points: 365 },
      { rank: 4, nation: 'SLO', points: 267 },
      { rank: 5, nation: 'SUI', points: 228 },
    ]);
  });

  it('reads the totals of the overall World Cup', () => {
    expect(parseCupStanding(fixture('fis-cup-standing'))).toEqual([
      { rank: 1, name: 'Stephan Embacher', nation: 'AUT', points: 245 },
      { rank: 2, name: 'Raffael Zimmermann', nation: 'AUT', points: 172 },
      {
        rank: 3,
        name: 'Kristoffer Eriksen Sundal',
        nation: 'NOR',
        points: 163,
      },
    ]);
  });
});
