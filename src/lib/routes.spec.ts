import { describe, expect, it } from 'vitest';
import {
  cupOf,
  NAV,
  navOf,
  routePath,
  sectionOf,
  withBase,
  type Route,
} from './routes';

describe('routePath', () => {
  it.each<[Route, string]>([
    [{ name: 'home' }, '/'],
    [{ name: 'season', seasonId: '2026-2027' }, '/2026-2027/'],
    [
      { name: 'event', seasonId: '2026-2027', slug: 'wisla' },
      '/2026-2027/wisla/',
    ],
    [
      { name: 'event-summary', seasonId: '2026-2027', slug: 'ruka' },
      '/2026-2027/ruka/podsumowanie/',
    ],
    [
      {
        name: 'event-summary',
        seasonId: '2026-2027',
        slug: 'ruka',
        cup: 'continental-cup',
      },
      '/puchar-kontynentalny/2026-2027/ruka/podsumowanie/',
    ],
    [
      {
        name: 'event-results',
        seasonId: '2026-2027',
        slug: 'ruka',
        page: 'indywidualny-2026-11-28',
      },
      '/2026-2027/ruka/wyniki/indywidualny-2026-11-28/',
    ],
    [
      {
        name: 'event-results',
        seasonId: '2026-2027',
        slug: 'ruka',
        page: 'indywidualny-2026-12-12',
        cup: 'continental-cup',
      },
      '/puchar-kontynentalny/2026-2027/ruka/wyniki/indywidualny-2026-12-12/',
    ],
    [{ name: 'standings', seasonId: '2026-2027' }, '/2026-2027/klasyfikacja/'],
    [{ name: 'gallery', seasonId: '2026-2027' }, '/2026-2027/galeria/'],
    [{ name: 'tournaments' }, '/turnieje/'],
    [{ name: 'tournament', slug: 'tcs' }, '/turnieje/tcs/'],
    [{ name: 'hills' }, '/skocznie/'],
    [{ name: 'hill', slug: 'wisla' }, '/skocznie/wisla/'],
    [{ name: 'hills-compare' }, '/skocznie/porownanie/'],
    [{ name: 'nations' }, '/kraje/'],
    [{ name: 'nation', nation: 'POL' }, '/kraje/pol/'],
    [
      { name: 'nations-cup', seasonId: '2025-2026' },
      '/2025-2026/puchar-narodow/',
    ],
    [{ name: 'rules' }, '/zasady/'],
    [{ name: 'credits' }, '/zrodla/'],
    [{ name: 'countdown' }, '/odliczanie/'],
    [{ name: 'notifications' }, '/powiadomienia/'],
    [{ name: 'alerts' }, '/alerty/'],
    [{ name: 'home', cup: 'world-cup' }, '/'],
    [{ name: 'home', cup: 'continental-cup' }, '/puchar-kontynentalny/'],
    [
      { name: 'season', seasonId: '2026-2027', cup: 'continental-cup' },
      '/puchar-kontynentalny/2026-2027/',
    ],
    [
      {
        name: 'event',
        seasonId: '2026-2027',
        slug: 'ruka',
        cup: 'continental-cup',
      },
      '/puchar-kontynentalny/2026-2027/ruka/',
    ],
    [
      { name: 'standings', seasonId: '2026-2027', cup: 'continental-cup' },
      '/puchar-kontynentalny/2026-2027/klasyfikacja/',
    ],
  ])('builds the path of %o', (route, path) => {
    expect(routePath(route)).toBe(path);
  });
});

describe('withBase', () => {
  it('keeps a root path at the site root', () => {
    expect(withBase('/', '/skocznie/')).toBe('/skocznie/');
  });

  it('puts a subdirectory base in front', () => {
    expect(withBase('/skoki-narciarskie/', '/skocznie/')).toBe(
      '/skoki-narciarskie/skocznie/',
    );
    expect(withBase('/skoki-narciarskie', '/favicon.svg')).toBe(
      '/skoki-narciarskie/favicon.svg',
    );
  });
});

describe('sectionOf', () => {
  it.each<[Route, string | undefined]>([
    [{ name: 'home' }, undefined],
    [{ name: 'credits' }, undefined],
    [{ name: 'countdown' }, undefined],
    [{ name: 'notifications' }, undefined],
    [{ name: 'alerts' }, undefined],
    [{ name: 'season', seasonId: '2026-2027' }, 'schedule'],
    [{ name: 'event', seasonId: '2026-2027', slug: 'ruka' }, 'schedule'],
    [{ name: 'standings', seasonId: '2026-2027' }, 'standings'],
    [{ name: 'gallery', seasonId: '2026-2027' }, 'gallery'],
    [{ name: 'tournament', slug: 'tcs' }, 'tournaments'],
    [{ name: 'hill', slug: 'wisla' }, 'hills'],
    [{ name: 'hills-compare' }, 'hills'],
    [{ name: 'nation', nation: 'POL' }, 'nations'],
    [{ name: 'nations-cup', seasonId: '2025-2026' }, 'nations'],
    [{ name: 'rules' }, 'rules'],
  ])('puts %o in %s', (route, section) => {
    expect(sectionOf(route)).toBe(section);
  });

  it('marks the landing page of every nav entry as its own section', () => {
    for (const entry of NAV) {
      expect(sectionOf(entry.route('2026-2027'))).toBe(entry.section);
    }
  });
});

describe('navOf', () => {
  it('gives the Continental Cup only the sections it has', () => {
    expect(navOf('continental-cup').map((entry) => entry.section)).toEqual([
      'schedule',
      'standings',
      'nations',
    ]);
    expect(navOf('world-cup')).toEqual(NAV);
  });

  it('keeps every link in the chosen cup', () => {
    for (const entry of navOf('continental-cup')) {
      expect(cupOf(entry.route('2026-2027', 'continental-cup'))).toBe(
        'continental-cup',
      );
    }
  });
});

describe('NAV', () => {
  it('gives every entry its own shortcut, apart from the fixed keys', () => {
    const keys = NAV.map((entry) => entry.shortcut);

    expect(new Set(keys).size).toBe(keys.length);
    for (const reserved of ['?', 'h', 'd', 'l']) {
      expect(keys).not.toContain(reserved);
    }
  });
});
