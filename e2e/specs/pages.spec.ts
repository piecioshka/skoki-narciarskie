import { expect, test } from '@playwright/test';

const PAGES = [
  '/2026-2027/klasyfikacja/',
  '/kraje/pol/',
  '/2025-2026/puchar-narodow/',
  '/2026-2027/galeria/',
  '/2026-2027/wisla/',
  '/2026-2027/ruka/wyniki/indywidualny-2026-11-28/',
  '/2026-2027/lillehammer/wyniki/mieszany-2026-11-20/',
  '/odliczanie/',
];

test.describe('navigation', () => {
  test('top bar links to every section', async ({ page }) => {
    await page.goto('/');

    const nav = page.locator('.topbar__nav');

    await expect(nav.getByRole('link')).toHaveText([
      'Terminarz',
      'Klasyfikacja',
      'Reprezentacje',
      'Skocznie',
      'Turnieje',
      'Galeria',
      'Zasady',
    ]);
    await nav.getByRole('link', { name: 'Reprezentacje' }).click();
    await expect(page).toHaveURL(/\/kraje\/$/);
  });

  test('"r", "n" and "g" open standings, nations and gallery', async ({
    page,
  }) => {
    await page.goto('/');
    await page.keyboard.press('r');
    await expect(page).toHaveURL(/\/klasyfikacja\/$/);
    await page.waitForLoadState('load');
    await page.keyboard.press('n');
    await expect(page).toHaveURL(/\/kraje\/$/);
    // The shortcut handler exists only once the page script has run.
    await page.waitForLoadState('load');
    await page.keyboard.press('g');
    await expect(page).toHaveURL(/\/galeria\/$/);
  });
});

test.describe('active navigation link', () => {
  const cases = [
    ['/2026-2027/', 'Terminarz'],
    ['/2026-2027/wisla/', 'Terminarz'],
    ['/2026-2027/klasyfikacja/', 'Klasyfikacja'],
    ['/kraje/pol/', 'Reprezentacje'],
    ['/2025-2026/puchar-narodow/', 'Reprezentacje'],
    ['/2026-2027/galeria/', 'Galeria'],
  ] as const;

  for (const [path, label] of cases) {
    test(`${path} marks "${label}"`, async ({ page }) => {
      await page.goto(path);

      const current = page.locator('.topbar__nav [aria-current="page"]');

      await expect(current).toHaveCount(1);
      await expect(current).toHaveText(label);
    });
  }

  test('home page marks nothing', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.locator('.topbar__nav [aria-current="page"]'),
    ).toHaveCount(0);
  });
});

test.describe('standings', () => {
  test('a season in progress shows its current table', async ({ page }) => {
    await page.goto('/2026-2027/klasyfikacja/');

    await expect(page.locator('.table__row').first()).toContainText(
      'Stephan Embacher',
    );
    await expect(
      page.getByRole('heading', { name: /Końcowa klasyfikacja/ }),
    ).toHaveCount(0);
  });

  test('a finished season shows its final table', async ({ page }) => {
    await page.goto('/2025-2026/klasyfikacja/');

    const rows = page.locator('.table__row');

    await expect(rows.first()).toContainText('Domen Prevc');
    await expect(rows.first()).toContainText('2148');
    await expect(page.locator('.table__row--home').first()).toContainText(
      'Kacper Tomasiak',
    );
  });

  test('nation tags leave only the athletes of the pressed countries', async ({
    page,
  }) => {
    await page.goto('/2025-2026/klasyfikacja/');

    const tags = page.getByRole('group', { name: 'Filtruj według kraju' });
    const poland = tags.getByRole('button', { name: /POL/ });
    const visibleRows = page.locator('.table__row:visible');

    await expect(tags.getByRole('button').first()).toContainText('POL');
    await expect(poland).toContainText('8');
    await expect(visibleRows).toHaveCount(77);
    await poland.click();
    await expect(poland).toHaveAttribute('aria-pressed', 'true');
    await expect(visibleRows).toHaveCount(8);
    await expect(visibleRows.first()).toContainText('Kacper Tomasiak');
    await tags.getByRole('button', { name: /SLO/ }).click();
    await expect(visibleRows.first()).toContainText('Domen Prevc');
    await expect(
      page.locator(
        '.table__row:visible:not([data-nation="POL"]):not([data-nation="SLO"])',
      ),
    ).toHaveCount(0);
    await tags.getByRole('button', { name: /SLO/ }).click();
    await poland.click();
    await expect(visibleRows).toHaveCount(77);
  });

  test('pressed nation tags are remembered when switching seasons', async ({
    page,
  }) => {
    await page.goto('/2022-2023/klasyfikacja/');
    await page.getByRole('button', { name: /POL/ }).click();
    await page
      .locator('.season-switch')
      .getByRole('link', { name: '2021/2022' })
      .click();
    await expect(page).toHaveURL(/\/2021-2022\/klasyfikacja\/$/);
    await expect(page.getByRole('button', { name: /POL/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(
      page.locator('.table__row:visible:not(.table__row--home)'),
    ).toHaveCount(0);
  });

  test('column headers are written in sentence case', async ({ page }) => {
    await page.goto('/2025-2026/klasyfikacja/');

    const transform = await page
      .locator('th')
      .first()
      .evaluate((element) => getComputedStyle(element).textTransform);

    expect(transform).toBe('none');
    await expect(page.locator('th')).toHaveText([
      'Miejsce',
      'Zawodnik',
      'Punkty',
      'Kraj',
      'Wiek',
    ]);
  });
});

test.describe('polish team', () => {
  test('shows both teams with their head coaches', async ({ page }) => {
    await page.goto('/kraje/pol/');

    const teamA = page.locator('.team[data-team="a"]');
    const teamB = page.locator('.team[data-team="b"]');

    await expect(teamA.locator('.people__item--lead')).toContainText(
      'Maciej Maciusiak',
    );
    await expect(teamA).toContainText('Kacper Tomasiak');
    await expect(teamB.locator('.people__item--lead')).toContainText(
      'Wojciech Topór',
    );
    await expect(teamB).toContainText('Aleksander Zniszczoł');
    await expect(
      teamA.getByRole('link', { name: 'Maciej Maciusiak' }),
    ).toHaveAttribute('href', /pl\.wikipedia\.org\/wiki\/Maciej_Maciusiak/);
  });
});

test.describe('gallery', () => {
  test('shows program scans with a credit and a full-size link', async ({
    page,
    request,
  }) => {
    await page.goto('/2026-2027/galeria/');

    const item = page
      .locator('.gallery__item')
      .filter({ hasText: 'Program sezonu' });
    const image = item.locator('img');

    await expect(item).toHaveCount(1);
    await expect(
      item.getByRole('link', { name: 'Autor programów' }),
    ).toHaveAttribute('href', /facebook\.com/);
    await expect(image).toHaveAttribute('alt', /Odręczny program/);
    // The image is lazy, so wait until it has really been decoded.
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            element instanceof HTMLImageElement && element.naturalWidth > 0,
        ),
      )
      .toBe(true);

    const href = await item.locator('.gallery__link').getAttribute('href');
    const response = await request.get(href ?? '');

    expect(response.headers()['content-type']).toContain('image/webp');
  });
});

test.describe('tournaments', () => {
  test('index lists every tournament with its status', async ({ page }) => {
    await page.goto('/turnieje/');

    await expect(page.locator('.tournament-card')).toHaveCount(8);
    await expect(page.locator('.tournament-card .banner--photo')).toHaveCount(
      8,
    );
    await expect(
      page.locator(
        '.tournament-card[data-tournament="turniej-czterech-skoczni"]',
      ),
    ).toContainText('Rozgrywany');
    await expect(
      page.locator('.tournament-card[data-tournament="raw-air"]'),
    ).toContainText('Zawieszony');
    await expect(page.locator('.topbar__nav [aria-current="page"]')).toHaveText(
      'Turnieje',
    );
  });

  test('profile shows rules, events of the season and recent winners', async ({
    page,
  }) => {
    await page.goto('/turnieje/turniej-czterech-skoczni/');

    await expect(
      page.getByRole('heading', { name: 'Turniej Czterech Skoczni' }),
    ).toBeVisible();
    await expect(page.locator('.event-card')).toHaveCount(4);
    await expect(page.locator('.table__row').first()).toContainText(
      'Domen Prevc',
    );
    await expect(page.locator('main')).toContainText('systemem KO');
    await expect(page.locator('.photo__credit')).toContainText(
      /CC BY|Public domain/,
    );

    const rows = page.locator('.table__row');

    await expect(rows).toHaveCount(74);
    await expect(rows.last()).toContainText('1953');
    await expect(rows.last()).toContainText('Sepp Bradl');
    await expect(rows.filter({ hasText: '2005/06' })).toContainText(
      /Janne Ahonen, .*Jakub Janda/,
    );
    await expect(rows.filter({ hasText: '1957/58' })).toContainText(
      'GDR Helmut Recknagel',
    );
  });

  test('lists the tournaments of the 2000s as well', async ({ page }) => {
    await page.goto('/turnieje/turniej-nordycki/');
    await expect(page.locator('.table__row')).toHaveCount(14);
    await expect(
      page.locator('.table__row').filter({ hasText: '2007' }),
    ).toContainText('Adam Małysz');

    await page.goto('/turnieje/fis-team-tour/');
    await expect(page.locator('.table__row').first()).toContainText('Norwegia');
  });

  test('event page links to its tournament', async ({ page }) => {
    await page.goto('/2026-2027/innsbruck/');
    await page
      .locator('.event-header')
      .getByRole('link', { name: 'Turniej Czterech Skoczni' })
      .click();
    await expect(page).toHaveURL(/\/turnieje\/turniej-czterech-skoczni\/$/);
  });

  test('navigation links stay inside a 320 px screen', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/turnieje/raw-air/');

    const links = page.locator('.topbar__nav a');
    const count = await links.count();

    for (let index = 0; index < count; index += 1) {
      const box = await links.nth(index).boundingBox();

      expect(box?.x).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
    }

    // The strip must not cover the page heading.
    const nav = await page.locator('.topbar__nav').boundingBox();
    const first = await page.locator('main > *').first().boundingBox();

    expect(first?.y).toBeGreaterThanOrEqual((nav?.y ?? 0) + (nav?.height ?? 0));
  });
});

test.describe('season archive', () => {
  test('schedule switches between seasons', async ({ page }) => {
    await page.goto('/2026-2027/');

    const switcher = page.locator('.season-switch');

    // Newest season first; the archive grows as earlier seasons are imported.
    await expect(switcher.getByRole('link').first()).toHaveText('2026/2027');
    await expect(switcher.getByRole('link').nth(1)).toHaveText('2025/2026');
    expect(await switcher.getByRole('link').count()).toBeGreaterThanOrEqual(4);
    await switcher.getByRole('link', { name: '2025/2026' }).click();
    await expect(page).toHaveURL(/\/2025-2026\/$/);
    await expect(page.locator('.event-card')).toHaveCount(19);
    await expect(
      page.locator('.event-card[data-event="klingenthal"]'),
    ).toHaveAttribute('data-phase', 'finished');
  });

  test('finished competition shows its podium and a link to results', async ({
    page,
  }) => {
    await page.goto('/2025-2026/wisla/');

    const row = page.locator('.competition').first();

    await expect(row.locator('.podium__place')).toHaveText([
      /1\..*Domen Prevc/,
      /2\..*Philipp Raimund/,
      /3\..*Ryoyu Kobayashi/,
    ]);
    await expect(row).toContainText('skocznia duża');
    await expect(
      row.getByRole('link', { name: 'Wyniki oficjalne (HTML)' }),
    ).toBeVisible();
    await expect(
      row.getByRole('link', { name: 'Wyniki na żywo' }),
    ).toBeHidden();
  });

  test('team podium names countries and cancelled events are marked', async ({
    page,
  }) => {
    await page.goto('/2025-2026/zakopane/');
    await expect(page.locator('.podium').first()).toContainText('Austria');
    await expect(page.locator('.competition').first()).toContainText(
      'Konkurs duetów',
    );

    await page.goto('/2025-2026/lake-placid/');
    await expect(page.locator('.competition').first()).toContainText(
      'Odwołany',
    );
  });

  test('home page still shows the newest season', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-11-16T12:00:00Z'));
    await page.goto('/');
    await expect(page.locator('.js-next:visible')).toContainText('Lillehammer');
    await expect(page.locator('.js-next:visible')).toContainText('2026-11-20');
  });
});

test.describe('external links', () => {
  const hasPictogram = (element: Element): boolean => {
    const after = getComputedStyle(element, '::after');

    return after.content !== 'none' && after.maskImage !== 'none';
  };

  test('links leaving the site end with a pictogram', async ({ page }) => {
    await page.goto('/2026-2027/wisla/');

    const external = page.locator('main a[href^="http"]');
    const count = await external.count();

    expect(count).toBeGreaterThan(5);
    for (let index = 0; index < count; index += 1) {
      expect(await external.nth(index).evaluate(hasPictogram)).toBe(true);
    }
  });

  test('links leaving the site open in a new tab', async ({ page }) => {
    await page.goto('/2026-2027/wisla/');

    const external = page.locator('main a[href^="http"]').first();

    await expect(external).toHaveAttribute('target', '_blank');
    await expect(external).toHaveAttribute('rel', /noopener/);
    await expect(page.locator('.back-link')).not.toHaveAttribute(
      'target',
      '_blank',
    );
  });

  test('internal links and the icon-only GitHub button have none', async ({
    page,
  }) => {
    await page.goto('/2026-2027/wisla/');

    const internal = page.locator('.back-link');
    const github = page.locator('.topbar__actions a[href^="https://github"]');

    expect(await internal.evaluate(hasPictogram)).toBe(false);
    expect(await github.evaluate(hasPictogram)).toBe(false);
  });
});

test.describe('hill profiles', () => {
  test('index lists every hill with a photo', async ({ page }) => {
    await page.goto('/skocznie/');
    await expect(page.locator('.tournament-card:visible')).toHaveCount(43);
    expect(await page.locator('.hill-card__image:visible').count()).toBe(43);
    await expect(page.locator('.topbar__nav [aria-current="page"]')).toHaveText(
      'Skocznie',
    );
  });

  test('button groups hills by country and remembers the choice', async ({
    page,
  }) => {
    await page.goto('/skocznie/');

    const button = page.getByRole('button', { name: 'Grupuj według kraju' });
    const germany = page.locator('.country-group[data-country="DE"]');

    await expect(germany).toBeHidden();
    await button.click();
    await expect(germany).toBeVisible();
    await expect(germany.locator('.tournament-card')).toHaveCount(6);
    await expect(page.locator('.country-group__title').first()).toContainText(
      'Austria',
    );
    await expect(page.locator('.tournament-card:visible')).toHaveCount(43);
    await page.reload();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(germany).toBeVisible();
  });

  test('grouped view has a table of contents on the right', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/skocznie/');

    const toc = page.locator('.toc');

    await expect(toc).toBeHidden();
    await page.getByRole('button', { name: 'Grupuj według kraju' }).click();
    await expect(toc).toBeVisible();
    await expect(toc.locator('.toc__link')).toHaveCount(17);

    const content = await page.locator('.with-toc__content').boundingBox();
    const box = await toc.boundingBox();

    expect(box?.x).toBeGreaterThan((content?.x ?? 0) + (content?.width ?? 0));
    await toc.getByRole('link', { name: /Polska/ }).click();
    await expect(page).toHaveURL(/#country-pl$/);
    await expect(page.locator('#country-pl')).toBeInViewport();
    await expect(toc.getByRole('link', { name: /Polska/ })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  test('profile shows the photo with credit, data and past winners', async ({
    page,
  }) => {
    await page.goto('/skocznie/schattenbergschanze/');

    await expect(
      page.getByRole('heading', {
        name: 'Schattenbergschanze HS137',
        level: 2,
      }),
    ).toBeVisible();
    await expect(page.locator('.event-header')).toContainText('Oberstdorf');
    await expect(page.locator('.photo__credit')).toContainText(
      /CC BY|Public domain/,
    );
    await expect(page.locator('.hill__record')).toContainText('143,5 m');
    await expect(
      page.locator('.event-header').getByRole('link', {
        name: 'Turniej Czterech Skoczni',
      }),
    ).toBeVisible();

    const visits = page.locator('section', {
      has: page.getByRole('heading', { name: 'Konkursy na tej skoczni' }),
    });

    await expect(
      visits.locator('.table__row').filter({ hasText: '2025/2026' }),
    ).toContainText('Domen Prevc');
  });

  test('event page links to the hill profile and credits list the photos', async ({
    page,
  }) => {
    await page.goto('/2026-2027/zakopane/');
    await page.locator('.hill__title a').click();
    await expect(page).toHaveURL(/\/skocznie\/wielka-krokiew\/$/);

    await page.goto('/zrodla/');
    await expect(page.locator('.table__row').first()).toBeVisible();
    expect(await page.locator('.table__row').count()).toBeGreaterThanOrEqual(
      18,
    );
  });
});

test.describe('rules', () => {
  test('explains scoring with diagrams', async ({ page }) => {
    await page.goto('/zasady/');

    await expect(
      page.getByRole('heading', { name: 'Zasady skoków narciarskich' }),
    ).toBeVisible();
    await expect(page.getByRole('img', { name: 'Skocznia' })).toBeVisible();
    await expect(page.locator('.formula__part')).toHaveText([
      'odległość',
      'styl',
      'wiatr',
      'belka',
    ]);
    // 18.5, 19, 19, 19.5, 18: the highest and the lowest mark are dropped.
    await expect(page.locator('.marks__item--dropped')).toHaveText([
      '19,5',
      '18',
    ]);
    await expect(page.locator('.marks__item--total')).toHaveText('56,5');
    await expect(page.locator('main')).toContainText('60 + 5 x 1,8 = 69');
    await expect(page.locator('.topbar__nav [aria-current="page"]')).toHaveText(
      'Zasady',
    );
  });
});

test.describe('event tags', () => {
  test('championships, Four Hills and ski flying use different colors', async ({
    page,
  }) => {
    await page.goto('/2026-2027/');

    const colorOf = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    const colors = [
      await colorOf('.badge--championships'),
      await colorOf('.badge--four-hills'),
      await colorOf('.badge--ski-flying'),
    ];

    expect(new Set(colors).size).toBe(3);
  });
});

test.describe('maps', () => {
  test('hills page shows every venue on a map', async ({ page }) => {
    await page.goto('/skocznie/');

    const map = page.locator('.js-map');

    await expect(map).toHaveAttribute('data-ready', 'true');
    // Two Falun hills share one marker.
    await expect(map.locator('path.leaflet-interactive')).toHaveCount(42);
    await expect(
      page.locator('.tournament-card[data-hill="zakopane"]:visible'),
    ).toContainText('Zakopane, Polska');
  });

  test('schedule shows the venues of the season on a map', async ({ page }) => {
    await page.goto('/2026-2027/');

    const map = page.locator('.js-map');

    await expect(map).toHaveAttribute('data-ready', 'true');
    await expect(map.locator('path.leaflet-interactive')).toHaveCount(18);
  });

  test('hill profile ends with a map of its location', async ({ page }) => {
    await page.goto('/skocznie/mackenzie-intervale/');

    const map = page.locator('.js-map');

    await expect(map).toHaveAttribute('data-ready', 'true');
    await expect(map.locator('path.leaflet-interactive')).toHaveCount(1);
    await expect(page.locator('.event-header')).toContainText(
      'Lake Placid, Stany Zjednoczone',
    );
  });

  test('event page shows its hill on a map', async ({ page }) => {
    await page.goto('/2026-2027/titisee-neustadt/');

    const map = page.locator('.js-map');
    const marker = map.locator('path.leaflet-interactive');

    await expect(map).toHaveAttribute('data-ready', 'true');
    await expect(marker).toHaveCount(1);
    await marker.click();
    await map.locator('.map__link').click();
    await expect(page).toHaveURL(/\/skocznie\/hochfirstschanze\/$/);
  });

  test('map stays under the sticky top bar', async ({ page }) => {
    await page.goto('/skocznie/');
    await page.locator('.js-map').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 300);

    const covered = await page.evaluate(() => {
      const bar = document.querySelector('.topbar');
      const top = document.elementFromPoint(window.innerWidth / 2, 20);

      return bar !== null && top !== null && bar.contains(top);
    });

    expect(covered).toBe(true);
  });
});

test.describe('nations', () => {
  test('index ranks countries by World Cup points', async ({ page }) => {
    await page.goto('/kraje/');

    const rows = page.locator('.table__row');

    expect(await rows.count()).toBeGreaterThan(15);
    await rows.filter({ hasText: 'Polska' }).getByRole('link').click();
    await expect(page).toHaveURL(/\/kraje\/pol\/$/);
  });

  test('index highlights Poland like the Poles in the standings', async ({
    page,
  }) => {
    await page.goto('/kraje/');

    const home = page.locator('#nations-flat .table__row--home');

    await expect(home).toHaveCount(1);
    await expect(home).toContainText('Polska');

    const color = await home.evaluate(
      (node) => getComputedStyle(node).backgroundColor,
    );

    await page.goto('/2025-2026/klasyfikacja/');
    await expect(page.locator('.table__row--home').first()).toHaveCSS(
      'background-color',
      color,
    );
    // The view grouped by continent marks it as well.
    await page.goto('/kraje/');
    await expect(
      page.locator('#nations-grouped .table__row--home'),
    ).toHaveCount(1);
  });

  test('index numbers the countries by their place', async ({ page }) => {
    await page.goto('/kraje/');

    const flat = page.locator('#nations-flat');
    const places = await flat
      .locator('.table__row td:first-child')
      .allTextContents();

    await expect(flat.locator('th').first()).toHaveText('Miejsce');
    expect(places.map((text) => Number(text.trim()))).toEqual(
      places.map((_text, index) => index + 1),
    );
    // A continent table keeps the place among all countries.
    await page.getByRole('button', { name: /kontynent/i }).click();

    const japan = page.locator('#nations-grouped .table__row', {
      hasText: 'Japonia',
    });
    const overall = await flat
      .locator('.table__row', { hasText: 'Japonia' })
      .locator('td')
      .first()
      .textContent();

    await expect(japan.locator('td').first()).toHaveText(overall ?? '');
    expect(Number(overall)).toBeGreaterThan(1);
  });

  test('index sorts by Crystal Globes, points and back by place', async ({
    page,
  }) => {
    await page.goto('/kraje/');
    await page.waitForLoadState('load');

    const flat = page.locator('#nations-flat');
    const header = (name: string) => flat.getByRole('columnheader', { name });
    const column = async (index: number): Promise<number[]> =>
      (
        await flat
          .locator(`.table__row td:nth-child(${index})`)
          .allTextContents()
      ).map((text) => Number(text.replace(/\s/g, '')));
    const sorted = (values: number[], sign: number): number[] =>
      [...values].sort((a, b) => sign * (a - b));

    await expect(header('Miejsce')).toHaveAttribute('aria-sort', 'ascending');
    for (const name of ['Kryształowe Kule', 'Punkty']) {
      await expect(
        header(name).locator('.sort-button__icon--none'),
      ).toBeVisible();
    }

    // The first click puts the most Crystal Globes on top.
    await header('Kryształowe Kule').getByRole('button').click();
    await expect(header('Kryształowe Kule')).toHaveAttribute(
      'aria-sort',
      'descending',
    );
    await expect(header('Miejsce')).not.toHaveAttribute('aria-sort');
    expect(await column(4)).toEqual(sorted(await column(4), -1));
    await expect(flat.locator('.table__row').first()).toContainText('Austria');
    await expect(flat.locator('.table__row').nth(1)).toContainText('Polska');

    await header('Kryształowe Kule').getByRole('button').click();
    expect(await column(4)).toEqual(sorted(await column(4), 1));

    await header('Punkty').getByRole('button').click();
    expect(await column(5)).toEqual(sorted(await column(5), -1));
    await header('Punkty').getByRole('button').click();
    expect(await column(5)).toEqual(sorted(await column(5), 1));

    await header('Miejsce').getByRole('button').click();
    expect(await column(1)).toEqual(sorted(await column(1), 1));
    await expect(flat.locator('.table__row').first()).toContainText('Austria');
  });

  test('navigation fits one line beside the logo on a desktop', async ({
    page,
  }) => {
    for (const width of [1150, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/kraje/');
      // System fonts differ in width; this one is among the widest.
      await page.addStyleTag({
        content: '.topbar * { font-family: Verdana, "DejaVu Sans" !important }',
      });

      const links = page.locator('.topbar__nav a');
      const first = await links.first().boundingBox();
      const last = await links.last().boundingBox();
      const actions = await page.locator('.topbar__actions').boundingBox();

      expect(last?.y).toBe(first?.y);
      expect((last?.x ?? 0) + (last?.width ?? 0)).toBeLessThanOrEqual(
        actions?.x ?? 0,
      );
    }
    await expect(page.locator('.topbar__nav [aria-current="page"]')).toHaveText(
      'Reprezentacje',
    );
  });

  test('button groups nations by continent', async ({ page }) => {
    await page.goto('/kraje/');

    const button = page.getByRole('button', {
      name: 'Grupuj według kontynentu',
    });
    const asia = page.locator('.country-group[data-continent="asia"]');

    await expect(asia).toBeHidden();
    await button.click();
    await expect(asia).toBeVisible();
    await expect(asia.locator('.country-group__title')).toHaveText('Azja');
    await expect(asia.locator('.table__row').first()).toContainText('Japonia');
    await expect(
      page.locator('.country-group[data-continent="north-america"]'),
    ).toContainText('Stany Zjednoczone');
    await page.reload();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  });

  test('wins and podiums cover the whole career', async ({ page }) => {
    await page.goto('/kraje/pol/');
    await expect(
      page
        .locator('section[aria-labelledby="athletes-title"] .table__row')
        .filter({ hasText: 'Kamil Stoch' }),
    ).toContainText('39 / 80');
    await expect(
      page
        .locator('section[aria-labelledby="athletes-title"] .table__row')
        .filter({ hasText: 'Adam Malysz' }),
    ).toContainText('39 / 92');
  });

  test('old team address leads to the Polish nation page', async ({ page }) => {
    await page.goto('/pl/2026-2027/polish-team/');
    await expect(page).toHaveURL(/\/kraje\/pol\/$/);
    await expect(page.locator('.team')).toHaveCount(2);
  });

  test('other nations show their squads and head coaches too', async ({
    page,
  }) => {
    await page.goto('/kraje/ger/');

    const teams = page.locator('.team');

    await expect(teams).toHaveCount(2);
    await expect(teams.first()).toContainText('Lehrgangsgruppe 1a');
    await expect(teams.first().locator('.people__item--lead')).toContainText(
      'Andreas Mitter',
    );
    await page.goto('/kraje/jpn/');
    await expect(page.locator('.team__title')).toHaveText('Kadra narodowa');
    // Nations without a confirmed squad for this season show none.
    await page.goto('/kraje/kaz/');
    await expect(page.locator('.team')).toHaveCount(0);
  });

  test('season dropdown shows the squad of an earlier season', async ({
    page,
  }) => {
    await page.goto('/kraje/pol/');

    const select = page.locator('.js-season-select');
    const visible = page.locator('.js-season-panel:visible');

    await expect(visible).toHaveCount(1);
    // The current season comes first and shows the teams with their staff.
    await expect(visible).toHaveAttribute('data-season', '2026-2027');
    await expect(visible.locator('.team')).toHaveCount(2);
    await select.selectOption('2000-2001');
    await expect(visible).toHaveAttribute('data-season', '2000-2001');
    await expect(visible.locator('.table__row').first()).toContainText(
      'Adam Malysz',
    );
    await expect(visible.locator('.table__row').first()).toContainText('1');
    await expect(visible.locator('.team')).toHaveCount(0);
    await expect(visible.locator('.coach')).toContainText('Apoloniusz Tajner');
    await select.selectOption('2017-2018');
    await expect(visible.locator('.coach')).toContainText('Stefan Horngacher');
    await expect(visible.locator('.table__row').first()).toContainText(
      'Kamil Stoch',
    );
    expect(
      await select.evaluate((element) => getComputedStyle(element).appearance),
    ).toBe('none');
  });

  test('nation page sums points, lists trophies and team results', async ({
    page,
  }) => {
    await page.goto('/kraje/pol/');

    const stoch = page
      .locator('section[aria-labelledby="athletes-title"] .table__row')
      .filter({ hasText: 'Kamil Stoch' });

    await expect(stoch).toContainText('Kryształowe Kule: 2');
    await expect(stoch).toContainText('Turniej Czterech Skoczni 2016/17');
    await expect(
      page
        .locator('section[aria-labelledby="athletes-title"] .table__row')
        .filter({ hasText: 'Adam Malysz' }),
    ).toContainText('Kryształowe Kule');

    const team = page.locator('section', {
      has: page.getByRole('heading', { name: 'Wyniki drużyny' }),
    });

    await expect(
      team.locator('.table__row').filter({ hasText: 'Zakopane' }).first(),
    ).toContainText('Konkurs duetów');

    const klingenthal = team
      .locator('.table__row')
      .filter({ hasText: '2019-12-14' });

    await expect(klingenthal).toHaveClass(/table__row--gold/);
    await expect(
      klingenthal.getByRole('img', { name: 'Złoty medal' }),
    ).toHaveText('🥇');
    await expect(team.locator('.table__row--silver').first()).toContainText(
      '🥈',
    );
    await expect(team.locator('.table__row--bronze').first()).toContainText(
      '🥉',
    );
  });

  test('standings link every athlete nation to its page', async ({ page }) => {
    await page.goto('/2025-2026/klasyfikacja/');
    await page
      .locator('.table__row')
      .first()
      .getByRole('link', { name: /SLO/ })
      .click();
    await expect(page).toHaveURL(/\/kraje\/slo\/$/);
  });
});

test.describe('past winners', () => {
  test('event page lists recent individual and team winners at the venue', async ({
    page,
  }) => {
    await page.goto('/2026-2027/zakopane/');

    const individual = page.locator('.past[data-past="individual"]');
    const team = page.locator('.past[data-past="team"]');

    expect(await individual.locator('.table__row').count()).toBeGreaterThan(0);
    expect(await individual.locator('.table__row').count()).toBeLessThanOrEqual(
      5,
    );
    await expect(individual.locator('.table__row').first()).toContainText(
      '2026-01-11',
    );
    await expect(individual.locator('.table__row').first()).toContainText(
      'Anze Lanisek',
    );
    await expect(team.locator('.table__row').first()).toContainText('Austria');
  });

  test('ski flying events do not mix in winners from the large hill', async ({
    page,
  }) => {
    await page.goto('/2026-2027/planica/');
    await expect(
      page.locator('.past[data-past="individual"] .table__row').first(),
    ).toContainText('Marius Lindvik');
  });
});

test.describe('hill', () => {
  test('event page shows technical data, the record and facts', async ({
    page,
  }) => {
    await page.goto('/2026-2027/zakopane/');

    const hill = page.locator('.hill[data-hill="zakopane"]');

    await expect(hill).toContainText('Wielka Krokiew HS140');
    await expect(hill.locator('.hill__record')).toContainText('147 m');
    await expect(hill.locator('.hill__record')).toContainText('Yukiya Satō');
    await expect(hill).toContainText('Punkt konstrukcyjny (K)');
    await expect(hill).toContainText('34,3°');
    await expect(hill.locator('.hill__fact')).toHaveCount(10);
  });

  test('Falun shows both hills of the World Championships', async ({
    page,
  }) => {
    await page.goto('/2026-2027/falun/');
    await expect(page.locator('.hill')).toHaveCount(2);
    await expect(page.locator('.hill').first()).toContainText('Lugnet HS95');
  });
});

test.describe('nations cup', () => {
  test('standings link to the Nations Cup of the same season', async ({
    page,
  }) => {
    await page.goto('/2025-2026/klasyfikacja/');
    await page.getByRole('link', { name: 'Puchar Narodów 2025/2026' }).click();
    await expect(page).toHaveURL(/\/2025-2026\/puchar-narodow\/$/);

    await page.goto('/2005-2006/klasyfikacja/');
    await expect(
      page.getByRole('link', { name: /Puchar Narodów/ }),
    ).toHaveCount(0);
  });

  test('a season shows countries ranked by FIS team points', async ({
    page,
  }) => {
    await page.goto('/2025-2026/puchar-narodow/');
    await expect(page.locator('#nations-cup-title')).toHaveText(
      'Puchar Narodów 2025/2026',
    );

    const first = page.locator('.table__row').first();

    await expect(first.locator('td').first()).toHaveText('1');
    await expect(first).toContainText('Austria');
    await expect(page.locator('.table__row--home')).toContainText('Polska');
    await first.getByRole('link', { name: /Austria/ }).click();
    await expect(page).toHaveURL(/\/kraje\/aut\/$/);
  });

  test('season switcher lists Nations Cup seasons and opens them', async ({
    page,
  }) => {
    await page.goto('/2025-2026/puchar-narodow/');

    const switcher = page.locator('.season-switch');

    await expect(switcher.getByRole('link')).toHaveCount(9);
    await expect(switcher.getByRole('link').last()).toHaveText('2018/2019');
    await expect(switcher.locator('[aria-current="page"]')).toHaveText(
      '2025/2026',
    );
    await switcher.getByRole('link', { name: '2020/2021' }).click();
    await expect(page).toHaveURL(/\/2020-2021\/puchar-narodow\/$/);
    await expect(page.locator('.table__row').first()).toBeVisible();
  });

  test('nations page links to the newest Nations Cup', async ({ page }) => {
    await page.goto('/kraje/');
    await page
      .getByRole('link', { name: /^Puchar Narodów \d{4}\/\d{4}$/ })
      .click();
    await expect(page).toHaveURL(/\/\d{4}-\d{4}\/puchar-narodow\/$/);
    await expect(page.locator('.table__row').first()).toBeVisible();
    await expect(page.locator('.topbar__nav [aria-current="page"]')).toHaveText(
      'Reprezentacje',
    );
  });
});

test.describe('standings archive', () => {
  test('season switcher opens final standings of earlier seasons', async ({
    page,
  }) => {
    await page.goto('/2026-2027/klasyfikacja/');

    const switcher = page.locator('.season-switch');

    await expect(switcher.getByRole('link')).toHaveCount(27);
    await switcher.getByRole('link', { name: '2020/2021' }).click();
    await expect(page).toHaveURL(/\/2020-2021\/klasyfikacja\/$/);
    await expect(page.locator('.table__row').first()).toContainText(
      'Halvor Egner Granerud',
    );
    await expect(page.locator('.notice')).toHaveCount(0);
  });
});

test.describe('officials', () => {
  test('event page lists judges when FIS has published them', async ({
    page,
  }) => {
    await page.goto('/2026-2027/wisla/');

    const officials = page.locator('section', {
      has: page.getByRole('heading', { name: 'Sędziowie i delegaci' }),
    });

    await expect(officials.locator('.people__item')).toHaveCount(7);
    await expect(officials).toContainText('Jan Ciapała');
    await expect(officials).toContainText('Delegat techniczny FIS');
  });

  test('event page skips the section when nothing is known', async ({
    page,
  }) => {
    await page.goto('/2026-2027/lahti/');
    await expect(
      page.getByRole('heading', { name: 'Sędziowie i delegaci' }),
    ).toHaveCount(0);
  });
});

test.describe('layout of section pages', () => {
  for (const width of [320, 400, 1440]) {
    for (const path of PAGES) {
      test(`${path} fits ${width} px with a 56 px top bar`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        const topbar = await page.locator('.topbar').boundingBox();

        expect(overflow).toBeLessThanOrEqual(0);
        expect(topbar?.height).toBe(56);
        await expect(page.locator('h1')).toHaveCount(1);
      });
    }
  }
});

test.describe('polish athletes', () => {
  test('each competition lists its Poles on the right', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/2026-2027/lillehammer/');

    await expect(page.locator('.competition .athletes')).toHaveCount(5);

    const mixed = page.locator('.competition', {
      hasText: 'Konkurs drużyn mieszanych',
    });
    const athletes = mixed.locator('.athletes');
    await expect(athletes.locator('.people__item')).toHaveCount(4);
    await expect(
      athletes.getByRole('link', { name: 'Anna Twardosz' }),
    ).toBeVisible();

    const info = await mixed.locator('.competition__info').boundingBox();
    const list = await athletes.boundingBox();
    expect(list!.x).toBeGreaterThan(info!.x + info!.width - 1);
    expect(list!.y).toBeCloseTo(info!.y, -1);
  });

  test('the lists show start numbers', async ({ page }) => {
    await page.goto('/2026-2027/oberstdorf/');

    await expect(
      page
        .locator('.competition[data-race="7828"] .people__item', {
          hasText: 'Kacper Tomasiak',
        })
        .locator('.athletes__bib'),
    ).toHaveText('nr 14');

    // In team competitions: the number of the team and of the jumper.
    await page.goto('/2026-2027/titisee-neustadt/');
    await expect(
      page.locator('.competition[data-race="7808"] .athletes__bib'),
    ).toHaveText(['nr 7-1', 'nr 7-2', 'nr 7-3', 'nr 7-4']);
  });

  test('Poles out of a qualification are greyed out', async ({ page }) => {
    await page.goto('/2026-2027/wisla/');

    const lists = page.locator('.competition .athletes');
    const out = lists.first().locator('.people__item--out .people__name');
    await expect(out).toHaveText([
      'Klemens Joniak',
      'Szymon Sarniak',
      'Dawid Kubacki',
      'Piotr Żyła',
    ]);
    await expect(lists.nth(1).locator('.people__item--out')).toHaveCount(0);
  });

  test('a competition before its start list has no list', async ({ page }) => {
    await page.goto('/2026-2027/lahti/');
    await expect(page.locator('.athletes')).toHaveCount(0);
  });
});

test.describe('fis documents', () => {
  test('event page links the FIS PDFs of the event and its competitions', async ({
    page,
  }) => {
    await page.goto('/2026-2027/lillehammer/');
    await expect(
      page.locator('.event-header').getByRole('link', {
        name: 'Program zawodów (PDF)',
      }),
    ).toHaveAttribute('href', /competition-attachment\/.+\.pdf$/);
    await expect(
      page.getByRole('link', { name: 'Wyniki treningu (PDF)' }),
    ).toHaveAttribute('href', /competition-attachment\/.+\.pdf$/);
    await expect(
      page
        .locator('.competition[data-race="7796"]')
        .getByRole('link', { name: 'Lista startowa kwalifikacji (PDF)' }),
    ).toBeVisible();
  });
});

test.describe('hill comparison', () => {
  test('the hills page links to the comparison table', async ({ page }) => {
    await page.goto('/skocznie/');
    await page.locator('#hills-compare-link').click();
    await expect(page).toHaveURL(/\/skocznie\/porownanie\/$/);
    await expect(
      page.getByRole('heading', { name: 'Porównanie skoczni' }),
    ).toBeVisible();
    await expect(page.locator('.topbar__nav [aria-current="page"]')).toHaveText(
      'Skocznie',
    );
  });

  test('lists every hill, biggest first, with the top values in bold', async ({
    page,
  }) => {
    await page.goto('/skocznie/porownanie/');

    const rows = page.locator('#hills-compare tbody .table__row');

    await expect(rows).toHaveCount(43);
    await expect(rows.first().locator('[data-column="hs"]')).toHaveText('240');
    await expect(rows.first()).toContainText('mamucia');
    await expect(
      page.locator('[data-hill="lahti"] [data-column="capacity"]'),
    ).toHaveClass(/compare-table__top/);
    await expect(
      page.locator('[data-hill="wisla"] .compare-table__hill a'),
    ).toHaveAttribute('href', /^\/skocznie\/[a-z0-9-]+\/$/);
  });

  test('sorts by a column and back', async ({ page }) => {
    await page.goto('/skocznie/porownanie/');
    await page.waitForLoadState('load');

    const rows = page.locator('#hills-compare tbody .table__row');
    const kPoint = page.locator('#hills-compare .js-sort[data-sort="k"]');

    await kPoint.click();
    await expect(rows.first().locator('[data-column="k"]')).toHaveText('200');
    await kPoint.click();
    await expect(rows.first()).toHaveAttribute('data-hill', 'villach');
  });

  test('the wide table scrolls inside its frame on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 400, height: 900 });
    await page.goto('/skocznie/porownanie/');

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator('.compare-wrap')).toHaveCSS('overflow-x', 'auto');
  });
});
