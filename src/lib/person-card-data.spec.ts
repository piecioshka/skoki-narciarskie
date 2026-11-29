import { describe, expect, it } from 'vitest';
import { parsePeople } from './person-card-data';

describe('parsePeople', () => {
  it('keeps well-formed entries by key', () => {
    const people = parsePeople({
      'kamil stoch': {
        name: 'Kamil Stoch',
        country: '🇵🇱 Polska',
        photo: { src: '/a.webp', width: 240, height: 360 },
        facts: [{ label: 'Data urodzenia', value: '1987-05-25' }],
      },
      'jan kowalski': { name: 'Jan Kowalski', facts: [] },
    });

    expect([...people.keys()]).toEqual(['kamil stoch', 'jan kowalski']);
    expect(people.get('kamil stoch')?.photo?.width).toBe(240);
  });

  it('drops entries of another shape', () => {
    const people = parsePeople({
      a: { name: 'A' },
      b: { name: 'B', facts: [{ label: 'x' }] },
      c: { name: 'C', facts: [], photo: { src: 1 } },
      d: null,
    });

    expect(people.size).toBe(0);
  });

  it('gives an empty map for anything that is not an object', () => {
    expect(parsePeople(null).size).toBe(0);
    expect(parsePeople('text').size).toBe(0);
  });
});
