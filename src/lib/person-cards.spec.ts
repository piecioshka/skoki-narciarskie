import { describe, expect, it } from 'vitest';
import { buildPersonCards } from './person-cards';
import { toPersonKey } from './person-key';
import { getStandings, getStandingsSeasons } from './standings';

const cards = buildPersonCards();

function factOf(key: string, label: string): string | undefined {
  return cards.get(key)?.facts.find((fact) => fact.label === label)?.value;
}

describe('buildPersonCards', () => {
  it('describes an athlete by the standings and the FIS biography', () => {
    const card = cards.get('kamil stoch');

    expect(card?.name).toBe('Kamil Stoch');
    expect(card?.nation).toBe('POL');
    expect(card?.birthDate).toBe('1987-05-25');
    expect(factOf('kamil stoch', 'Kryształowe Kule')).toBe('2');
    expect(factOf('kamil stoch', '🏆 Trofea')).toContain(
      'Turniej Czterech Skoczni 2016/17',
    );
  });

  it('does not list the seasons with World Cup points', () => {
    expect(
      [...cards.values()].flatMap((card) =>
        card.facts.filter((fact) => /sezon/i.test(fact.label)),
      ),
    ).toEqual([]);
  });

  it('lists the teams a head coach led', () => {
    const card = cards.get('lukasz kruczek');

    expect(card?.name).toBe('Łukasz Kruczek');
    expect(
      card?.facts
        .filter((fact) => fact.label === 'Trener główny')
        .map((fact) => fact.value),
    ).toEqual([
      '🇵🇱 Polska (2008/09 - 2015/16)',
      '🇮🇹 Włochy (2016/17 - 2018/19)',
    ]);
  });

  it('joins the spellings of one name into one person', () => {
    // The athlete is "Widhoelzl" in the FIS standings, the coach "Widhölzl".
    expect(cards.get('andreas widholzl')?.name).toBe('Andreas Widhölzl');
    expect(factOf('andreas widholzl', 'Punkty PŚ')).toBe(
      factOf('andreas widhoelzl', 'Punkty PŚ'),
    );
    expect(factOf('andreas widholzl', 'Punkty PŚ')).toBeDefined();
  });

  it('describes an athlete known only from the Continental Cup', () => {
    const card = cards.get('ben bayer');

    expect(card?.nation).toBe('GER');
    expect(card?.birthDate).toBeDefined();
    expect(factOf('ben bayer', 'Najlepsze miejsce w PK')).toBeDefined();
    expect(factOf('ben bayer', 'Punkty PK')).toBeDefined();
  });

  it('has a card for everyone in the Continental Cup standings', () => {
    const missing = getStandingsSeasons('continental-cup')
      .flatMap((id) => getStandings(id, 'continental-cup')?.rows ?? [])
      .map((row) => toPersonKey(`${row.givenName} ${row.familyName}`))
      .filter((key) => !factOf(key, 'Punkty PK'));

    expect(missing).toEqual([]);
  });

  it('sums the Continental Cup points of both FIS ids of one person', () => {
    // Belarus until 2006, Russia from 2011, under three spellings.
    for (const key of ['petr chaadaev', 'piotr tchaadaev']) {
      expect(factOf(key, 'Punkty PK')).toBe('189');
      expect(factOf(key, 'Najlepsze miejsce w PK')).toBe('50');
    }
  });
});
