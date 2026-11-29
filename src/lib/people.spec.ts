import { describe, expect, it } from 'vitest';
import { getAvatar, toLooseKey, toPersonKey } from './people';

describe('toPersonKey', () => {
  it('drops diacritics and case', () => {
    expect(toPersonKey('Piotr Żyła')).toBe('piotr zyla');
    expect(toPersonKey('Ari-Pekka Nikkola')).toBe('ari pekka nikkola');
  });

  it('folds capital letters that have no decomposition', () => {
    expect(toPersonKey('Benjamin Østvold')).toBe('benjamin ostvold');
    expect(toPersonKey('Łukasz Kruczek')).toBe('lukasz kruczek');
    expect(toPersonKey('Torgeir Brandtzæg')).toBe('torgeir brandtzaeg');
  });
});

describe('toLooseKey', () => {
  it('gives one key to the transliterations of a name', () => {
    expect(toLooseKey(toPersonKey('Jan Hoerl'))).toBe(
      toLooseKey(toPersonKey('Jan Hörl')),
    );
    expect(toLooseKey(toPersonKey('Anders Haare'))).toBe(
      toLooseKey(toPersonKey('Anders Håre')),
    );
  });
});

describe('getAvatar', () => {
  it('finds the portrait under another spelling of the name', () => {
    expect(getAvatar('Andreas Widhölzl')).toBeDefined();
    expect(getAvatar('Andreas Widhölzl')).toBe(getAvatar('Andreas Widhoelzl'));
  });

  it('gives nothing for an unknown person', () => {
    expect(getAvatar('Nobody Atall')).toBeUndefined();
  });
});
