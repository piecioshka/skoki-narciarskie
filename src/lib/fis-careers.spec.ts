import { describe, expect, it } from 'vitest';
import { parsePodiums, parseProfile } from './fis-careers';

function podiumsPage(
  rows: [number, number, number, number, number][],
  category = 'World Cup',
) {
  const body = rows
    .map(
      (cells) =>
        `<div class="table-row">${cells.map((cell) => `<div class="g-xs-4">${cell}</div>`).join('\n')}</div>`,
    )
    .join('\n');

  return `
    <script>var podiums = "Position 1 Position 2 Position 3 Podiums 1999 9 9 9 27";</script>
    <h3>${category} Podiums Individual</h3>
    <p>Summary Details Category World Cup FIS Ski-Flying World Championships Season</p>
    <div class="table-header">
      <div>Position 1</div> <div>Position 2</div> <div>Position 3</div> <div>Podiums</div>
    </div>
    ${body}
    <h3>World Cup Podiums Team</h3>`;
}

describe('parsePodiums', () => {
  it('sums the seasons of the individual podiums table', () => {
    expect(
      parsePodiums(
        podiumsPage([
          [2024, 3, 1, 2, 6],
          [2025, 1, 0, 4, 5],
        ]),
      ),
    ).toEqual({ wins: 4, second: 1, third: 6 });
  });

  it.each(['Continental Cup', 'FIS Cup', 'FIS Junior World Ski Championships'])(
    'does not count the podiums of the category %s',
    (category) => {
      expect(parsePodiums(podiumsPage([[2024, 3, 1, 2, 6]], category))).toEqual(
        { wins: 0, second: 0, third: 0 },
      );
    },
  );

  it('gives zeros when the athlete has no podium', () => {
    expect(parsePodiums('<p>No podiums</p>')).toEqual({
      wins: 0,
      second: 0,
      third: 0,
    });
  });
});

function profilePage(birthdate: string, club: string) {
  return `
    <div class="athlete-profile__team spacer__section">${club}</div>
    <ul class="profile-info">
      <li class="profile-info__entry" id="FIS Code">
        <span class="profile-info__field">FIS Code</span>
        <span class="profile-info__value">8281</span>
      </li>
      <li class="profile-info__entry" id="Birthdate">
        <span class="profile-info__field">Birthdate</span>
        <span class="profile-info__value hidden-xs">${birthdate}</span>
        <span class="profile-info__value hidden-sm-up">2006</span>
      </li>
    </ul>`;
}

describe('parseProfile', () => {
  it('reads the birth date as an ISO date and the club', () => {
    expect(parseProfile(profilePage('12-01-2006', 'SC Kitzb&amp;hel'))).toEqual(
      { birthDate: '2006-01-12', club: 'SC Kitzb&hel' },
    );
  });

  it('keeps only the year when FIS gives no day', () => {
    expect(parseProfile(profilePage('1987', ''))).toEqual({
      birthDate: '1987',
      club: null,
    });
  });

  it.each(['1970', '1900'])('takes the year %s alone as unknown', (year) => {
    expect(parseProfile(profilePage(year, '')).birthDate).toBeNull();
    expect(parseProfile(profilePage(`05-12-${year}`, '')).birthDate).toBe(
      `${year}-12-05`,
    );
  });

  it('gives nulls for a page without a profile', () => {
    expect(parseProfile('<p>Not found</p>')).toEqual({
      birthDate: null,
      club: null,
    });
  });
});
