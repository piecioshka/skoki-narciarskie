import { describe, expect, it } from 'vitest';
import { buildPersonCards } from './person-cards';

const cards = buildPersonCards('pl');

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

  it('uses the language of the page', () => {
    const english = buildPersonCards('en').get('kamil stoch');

    expect(english?.facts.map((fact) => fact.label)).toContain(
      'Crystal Globes',
    );
  });
});
