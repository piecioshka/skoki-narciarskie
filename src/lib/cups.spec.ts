import { describe, expect, it } from 'vitest';
import { switchCup } from './cups';

const seasons = {
  schedule: ['2026-2027', '2025-2026'],
  standings: ['2026-2027'],
};

describe('switchCup', () => {
  it('keeps the page and the season when the other cup has them', () => {
    expect(
      switchCup(
        { name: 'standings', seasonId: '2026-2027' },
        'continental-cup',
        seasons,
      ),
    ).toEqual({
      name: 'standings',
      seasonId: '2026-2027',
      cup: 'continental-cup',
    });
  });

  it('leads from an event to the schedule of its season', () => {
    expect(
      switchCup(
        {
          name: 'event',
          seasonId: '2025-2026',
          slug: 'ruka',
          cup: 'continental-cup',
        },
        'world-cup',
        seasons,
      ),
    ).toEqual({ name: 'season', seasonId: '2025-2026', cup: 'world-cup' });
  });

  it('falls back to the home page of the cup', () => {
    const home = { name: 'home', cup: 'continental-cup' };

    expect(
      switchCup(
        { name: 'standings', seasonId: '2000-2001' },
        'continental-cup',
        seasons,
      ),
    ).toEqual(home);
    expect(switchCup({ name: 'hills' }, 'continental-cup', seasons)).toEqual(
      home,
    );
  });
});
