import { describe, expect, it } from 'vitest';
import { legacyTarget } from './legacy-paths';

describe('legacyTarget', () => {
  it.each([
    ['/pl/', '/'],
    ['/en', '/'],
    ['/pl/2026-2027/', '/2026-2027/'],
    ['/en/2026-2027/wisla/', '/2026-2027/wisla/'],
    ['/pl/2026-2027/standings/', '/2026-2027/klasyfikacja/'],
    ['/pl/2026-2027/gallery/', '/2026-2027/galeria/'],
    ['/pl/2026-2027/nations-cup/', '/2026-2027/puchar-narodow/'],
    ['/pl/2026-2027/polish-team/', '/kraje/pol/'],
    ['/pl/2026-2027/calendar.ics', '/2026-2027/kalendarz.ics'],
    ['/pl/2026-2027/ruka/summary/', '/2026-2027/ruka/podsumowanie/'],
    [
      '/en/2026-2027/ruka/results/individual-2026-11-28-round-1/',
      '/2026-2027/ruka/wyniki/indywidualny-2026-11-28-seria-1/',
    ],
    [
      '/pl/2026-2027/ruka/results/mixed-team-2026-11-20-no-2/',
      '/2026-2027/ruka/wyniki/mieszany-2026-11-20-nr-2/',
    ],
    ['/pl/tournaments/', '/turnieje/'],
    ['/pl/tournaments/four-hills/', '/turnieje/turniej-czterech-skoczni/'],
    ['/en/tournaments/raw-air/', '/turnieje/raw-air/'],
    ['/pl/hills/wielka-krokiew/', '/skocznie/wielka-krokiew/'],
    ['/pl/nations/pol/', '/kraje/pol/'],
    ['/pl/rules/', '/zasady/'],
    ['/pl/credits/', '/zrodla/'],
    ['/pl/countdown/', '/odliczanie/'],
    ['/pl/notifications/', '/powiadomienia/'],
    ['/pl/alerts/', '/alerty/'],
    ['/pl/people.json', '/osoby.json'],
  ])('moves %s to %s', (path, target) => {
    expect(legacyTarget(path)).toBe(target);
  });

  it.each(['/', '/skocznie/', '/plany/', '/english/'])(
    'leaves %s alone',
    (path) => {
      expect(legacyTarget(path)).toBeUndefined();
    },
  );
});
