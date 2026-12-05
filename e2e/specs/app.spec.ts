import { expect, test, type Page } from '@playwright/test';

const BEFORE_SEASON = new Date('2026-11-16T12:00:00Z');
const DURING_FIRST_RACE = new Date('2026-11-21T16:00:00Z');
const AFTER_FIRST_EVENT = new Date('2026-11-24T12:00:00Z');
const AFTER_SEASON = new Date('2027-06-01T12:00:00Z');

const PAGES = ['/pl/', '/pl/2026-2027/', '/pl/2026-2027/lillehammer/'];

async function openAt(page: Page, path: string, now: Date): Promise<void> {
  await page.clock.setFixedTime(now);
  await page.goto(path);
}

test.describe('language', () => {
  test('root redirects to Polish for a Polish browser', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'pl-PL' });
    const page = await context.newPage();

    await page.goto('/');
    await expect(page).toHaveURL(/\/pl\/$/);
    await context.close();
  });

  test('root redirects to Polish for other browsers too', async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: 'de-DE' });
    const page = await context.newPage();

    await page.goto('/');
    await expect(page).toHaveURL(/\/pl\/$/);
    await context.close();
  });

  test('language switch keeps the current page and is remembered', async ({
    page,
  }) => {
    await page.goto('/pl/2026-2027/wisla/');
    await page.locator('#language-switch').click();
    await expect(page).toHaveURL(/\/en\/2026-2027\/wisla\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto('/');
    await expect(page).toHaveURL(/\/en\/$/);
  });
});

test.describe('home page', () => {
  test('shows the next competition with a countdown', async ({ page }) => {
    await openAt(page, '/pl/', BEFORE_SEASON);

    const next = page.locator('.js-next:visible');

    await expect(next).toHaveCount(1);
    await expect(next).toContainText('Lillehammer');
    await expect(next).toContainText('Kwalifikacje');
    await expect(next.locator('.js-countdown-value')).toHaveText(
      '4 dni 1 godz. 0 min 0 s',
    );
    await expect(next.locator('.watch__channel-names')).toHaveText(
      'Eurosport 1',
    );
    await expect(
      next.getByRole('link', { name: 'Wyniki na żywo' }),
    ).toBeHidden();
    await expect(
      next.getByRole('link', { name: 'Wyniki oficjalne (HTML)' }),
    ).toBeHidden();
  });

  test('opens where to watch on any next card', async ({ page }) => {
    // Cards other than the one shown without JS clone a shared panel.
    for (const now of [BEFORE_SEASON, AFTER_FIRST_EVENT]) {
      await openAt(page, '/pl/', now);

      const next = page.locator('.js-next:visible');
      const service = next.getByRole('link', { name: 'Pilot WP' });

      await expect(service).toBeHidden();
      await next.getByText('Gdzie obejrzeć').click();
      await expect(service).toBeVisible();
      await expect(service).toHaveAttribute('target', '_blank');
      await expect(next.locator('.watch__panel')).toHaveCount(1);
    }
  });

  test('links live results once the competition starts', async ({ page }) => {
    await openAt(page, '/pl/', DURING_FIRST_RACE);

    const next = page.locator('.js-next:visible');

    await expect(
      next.getByRole('link', { name: 'Wyniki na żywo' }),
    ).toHaveAttribute('href', /fis-ski\.com/);
    await expect(
      next.getByRole('link', { name: 'Wyniki na żywo' }),
    ).toBeVisible();
  });

  test('shows a photo of the hill next to the details', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openAt(page, '/pl/', BEFORE_SEASON);

    const next = page.locator('.js-next:visible');
    const photo = next.locator('.next__photo');

    await expect(photo).toHaveAttribute('alt', 'Lysgårdsbakken');
    await expect
      .poll(() =>
        photo.evaluate(
          (element) =>
            element instanceof HTMLImageElement && element.naturalWidth > 0,
        ),
      )
      .toBe(true);

    const title = await next.locator('.next__title').boundingBox();
    const box = await photo.boundingBox();

    expect(box?.x).toBeGreaterThan((title?.x ?? 0) + (title?.width ?? 0));

    // The photo fills the card but must not make it taller than its text.
    const card = await next.boundingBox();
    const more = await next.locator('.next__more').boundingBox();

    expect(box?.height).toBeLessThanOrEqual(card?.height ?? 0);
    expect(
      (card?.y ?? 0) +
        (card?.height ?? 0) -
        ((more?.y ?? 0) + (more?.height ?? 0)),
    ).toBeLessThan(40);
  });

  test('marks a running competition as live', async ({ page }) => {
    await openAt(page, '/pl/', DURING_FIRST_RACE);

    const next = page.locator('.js-next:visible');

    await expect(next).toHaveAttribute('data-race', '7795');
    await expect(next.locator('.js-phase')).toHaveText('Trwa');
    await expect(next.locator('.js-countdown')).toBeHidden();
  });

  test('lists only three upcoming events', async ({ page }) => {
    await openAt(page, '/pl/', AFTER_FIRST_EVENT);

    const events = page.locator('.js-upcoming-event:visible');

    await expect(events).toHaveCount(3);
    await expect(events.first()).toContainText('Ruka');
  });

  test('says the season is over after the last competition', async ({
    page,
  }) => {
    await openAt(page, '/pl/', AFTER_SEASON);

    await expect(page.locator('.js-next:visible')).toHaveCount(0);
    await expect(page.locator('.js-season-over')).toBeVisible();
  });
});

test.describe('countdown poster', () => {
  test('counts down to the next competition', async ({ page }) => {
    await openAt(page, '/pl/countdown/', BEFORE_SEASON);

    const poster = page.locator('.js-poster:visible');

    await expect(poster).toHaveCount(1);
    await expect(poster.locator('.poster__city')).toContainText('Lillehammer');
    await expect(poster.locator('.poster__digits')).toHaveText([
      '04',
      '01',
      '00',
      '00',
    ]);
    await expect(poster.locator('.poster__photo')).toBeVisible();
  });

  test('shows the start time and the date of the hill record', async ({
    page,
  }) => {
    await openAt(page, '/pl/countdown/', BEFORE_SEASON);

    const poster = page.locator('.js-poster:visible');

    await expect(poster.locator('.poster__start')).toContainText(
      /Start o \d{4}-\d{2}-\d{2} \d{2}:\d{2}/,
    );
    await expect(poster.locator('.poster__record-date')).toHaveText(
      /^\d{4}-\d{2}-\d{2}$/,
    );
  });

  test('exports the poster as a PNG in the chosen format', async ({ page }) => {
    await openAt(page, '/pl/countdown/', BEFORE_SEASON);
    await page.getByRole('button', { name: 'Pionowo' }).click();

    const download = page.waitForEvent('download');

    await page.getByRole('button', { name: 'Eksportuj obrazek' }).click();
    expect((await download).suggestedFilename()).toBe(
      'countdown-lillehammer-2026-11-20-story.png',
    );
    await expect(page.locator('.js-poster-export-status')).toHaveText(
      'Plik zapisany w pobranych.',
    );
  });

  test('copies the poster as a PNG to the clipboard', async ({ browser }) => {
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();

    await openAt(page, '/pl/countdown/', BEFORE_SEASON);
    await page.getByRole('button', { name: 'Pionowo' }).click();
    await page.getByRole('button', { name: 'Kopiuj obrazek' }).click();
    await expect(page.locator('.js-poster-export-status')).toHaveText(
      'Obrazek jest w schowku.',
    );

    const size = await page.evaluate(async () => {
      const [item] = await navigator.clipboard.read();
      const blob = await item?.getType('image/png');
      const bitmap = blob ? await createImageBitmap(blob) : undefined;

      return bitmap ? `${bitmap.width}x${bitmap.height}` : '';
    });

    expect(size).toBe('1080x1920');
    await context.close();
  });

  test('is linked from the next competition card', async ({ page }) => {
    await openAt(page, '/pl/', BEFORE_SEASON);
    await page
      .locator('.js-next:visible')
      .getByRole('link', { name: 'Odliczanie na plakacie' })
      .click();
    await expect(page).toHaveURL(/\/pl\/countdown\/$/);
  });

  test('switches to a portrait poster and remembers it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openAt(page, '/pl/countdown/', BEFORE_SEASON);
    await page.getByRole('button', { name: 'Pionowo' }).click();

    const box = await page.locator('.js-poster:visible').boundingBox();

    expect(box?.height).toBeGreaterThan(box?.width ?? 0);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Pionowo' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('shows a live banner instead of the clock', async ({ page }) => {
    await openAt(page, '/pl/countdown/', DURING_FIRST_RACE);

    const poster = page.locator('.js-poster:visible');

    await expect(poster.locator('.js-poster-live')).toHaveText('Konkurs trwa!');
    await expect(poster.locator('.js-poster-clock')).toBeHidden();
  });

  test('says the season is over after the last competition', async ({
    page,
  }) => {
    await openAt(page, '/pl/countdown/', AFTER_SEASON);

    await expect(page.locator('.js-poster:visible')).toHaveCount(0);
    await expect(page.locator('.js-season-over')).toBeVisible();
  });
});

test.describe('schedule', () => {
  test('lists every event of the season', async ({ page }) => {
    await openAt(page, '/pl/2026-2027/', AFTER_FIRST_EVENT);

    await expect(page.locator('.event-card')).toHaveCount(18);
    await expect(
      page.locator('.event-card[data-event="lillehammer"]'),
    ).toHaveAttribute('data-phase', 'finished');
    await expect(
      page.locator('.event-card[data-event="ruka"]'),
    ).toHaveAttribute('data-phase', 'upcoming');
    await expect(page.locator('.event-card[data-event="falun"]')).toContainText(
      'Mistrzostwa Świata',
    );
  });

  test('frames competitions of the current day in blue', async ({ page }) => {
    await openAt(
      page,
      '/pl/2026-2027/lillehammer/',
      new Date('2026-11-21T09:00:00Z'),
    );

    const framed = page.locator(
      ".competition[data-today='true'][data-phase='upcoming']",
    );

    await expect(framed).toHaveCount(1);
    await expect(framed).toContainText('2026-11-21');
    await expect(framed).toHaveCSS('box-shadow', /inset/);
    await expect(framed.locator('.js-slot-countdown')).toBeVisible();
    await expect(framed.locator('.js-slot-countdown')).toContainText(
      'Start za 6 godz. 50 min',
    );
    await expect(page.locator('.js-slot-countdown:visible')).toHaveCount(1);
    await expect(
      page.locator(".competition[data-today='false']").first(),
    ).toHaveCSS('box-shadow', 'none');
  });

  test('marks an event card as today, not live, before its start', async ({
    page,
  }) => {
    await openAt(page, '/pl/2026-2027/', new Date('2026-11-21T09:00:00Z'));

    const card = page.locator('.event-card[data-event="lillehammer"]');

    await expect(card).toHaveAttribute('data-phase', 'today');
    await expect(card.locator('.js-phase')).toHaveText('Dzisiaj');
    await expect(card).toHaveCSS('box-shadow', /inset/);
  });

  test('marks an event card as live during a competition', async ({ page }) => {
    await openAt(page, '/pl/2026-2027/', DURING_FIRST_RACE);

    await expect(
      page.locator('.event-card[data-event="lillehammer"] .js-phase'),
    ).toHaveText('Trwa');
  });

  test('marks an event card as today, not live, on the day of a competition without a time', async ({
    page,
  }) => {
    // Lahti 2027-02-13 has only a team competition with no announced time.
    await openAt(page, '/pl/2026-2027/', new Date('2027-02-13T12:00:00Z'));

    const card = page.locator('.event-card[data-event="lahti"]');

    await expect(card).toHaveAttribute('data-phase', 'today');
    await expect(card.locator('.js-phase')).toHaveText('Dzisiaj');
  });

  test('gives a cancelled competition no phase', async ({ page }) => {
    // Ruka 2025-11-30 15:50 local was cancelled; 14:00Z is inside its slot.
    await openAt(page, '/pl/2025-2026/ruka/', new Date('2025-11-30T14:00:00Z'));

    const cancelled = page.locator('.competition[data-race="7478"]');

    // The other competitions get a phase, so the page script has run.
    await expect(page.locator('.competition').first()).toHaveAttribute(
      'data-phase',
      /./,
    );
    await expect(cancelled).toContainText('Odwołany');
    await expect(cancelled).not.toHaveAttribute('data-phase');
    await expect(cancelled).toHaveCSS('box-shadow', 'none');
    await expect(cancelled.locator('.links__item--live')).toBeHidden();
    await expect(cancelled.locator('.watch')).toBeHidden();
    await expect(cancelled.locator('.links__item--results')).toBeVisible();
    await expect(cancelled.locator('.competition__info')).toHaveCSS(
      'opacity',
      '0.55',
    );
  });

  test('offers the season as a calendar feed', async ({ page, request }) => {
    await page.goto('/pl/2026-2027/');

    const href = await page
      .getByRole('link', { name: /Dodaj do kalendarza/ })
      .getAttribute('href');
    const response = await request.get(href ?? '');
    const body = await response.text();

    expect(response.headers()['content-type']).toContain('text/calendar');
    expect(body.match(/BEGIN:VEVENT/g)).toHaveLength(65);
  });
});

test.describe('event page', () => {
  test('shows the program with links per competition', async ({ page }) => {
    await openAt(page, '/pl/2026-2027/lillehammer/', DURING_FIRST_RACE);

    const rows = page.locator('.competition');

    await expect(rows).toHaveCount(6);
    await expect(rows.nth(1)).toContainText('Kwalifikacje');
    await expect(
      rows.nth(1).getByRole('link', { name: 'Wyniki kwalifikacji (HTML)' }),
    ).toHaveAttribute('href', /raceid=7796/);
  });

  test('keeps only results for a finished competition', async ({ page }) => {
    await openAt(page, '/pl/2026-2027/lillehammer/', AFTER_FIRST_EVENT);

    const row = page.locator('.competition[data-race="7796"]');

    await expect(row.locator('.js-phase')).toHaveText('Zakończony');
    await expect(row.locator('.watch')).toBeHidden();
    await expect(
      row.getByRole('link', { name: 'Wyniki kwalifikacji (HTML)' }),
    ).toBeVisible();
  });

  test('lists the training and the channels of each competition', async ({
    page,
  }) => {
    await openAt(page, '/pl/2026-2027/lillehammer/', BEFORE_SEASON);

    const training = page.locator('.competition').first();
    const mixed = page.locator('.competition[data-race="7794"]');

    await expect(training).toContainText('Oficjalny trening');
    await expect(training).toContainText('Bez transmisji w telewizji');
    await expect(
      training.getByRole('link', { name: 'Wyniki oficjalne (HTML)' }),
    ).toHaveCount(0);
    await expect(mixed.locator('.watch__channel-names')).toHaveText(
      'Eurosport 1, TTV',
    );
  });

  test('links the results of each training and round to their pages', async ({
    page,
  }) => {
    await openAt(
      page,
      '/pl/2026-2027/wisla/',
      new Date('2026-12-04T20:00:00Z'),
    );

    const program = page.locator('.competition-list').first();

    await expect(
      program.locator('.links__item--results a[href*="/results/"]'),
    ).toHaveText([
      'Wyniki 1. treningu',
      'Wyniki 2. treningu',
      'Wyniki kwalifikacji',
    ]);
    await program.getByRole('link', { name: 'Wyniki 2. treningu' }).click();
    await page.waitForLoadState('load');

    const rows = page.locator('.results-table tbody tr');

    await expect(rows).toHaveCount(65);
    await expect(rows.first()).toContainText('138,0 m');
    await page.getByRole('button', { name: 'Miejsce' }).click();
    await expect(rows.first()).toContainText('98,5 m');
    // Athletes who did not start stay at the end.
    await expect(rows.last()).toContainText('DNS');
    await expect(rows.last().locator('td').first()).toHaveCSS(
      'opacity',
      '0.55',
    );
  });

  for (const path of [
    'wisla/results/qualification-2026-12-04/',
    'ruka/results/individual-2026-11-28/',
    'lillehammer/results/mixed-team-2026-11-20/',
  ]) {
    test(`shows every column of ${path} on a phone`, async ({ page }) => {
      await page.setViewportSize({ width: 400, height: 900 });
      await page.goto(`/pl/2026-2027/${path}`);

      const hidden = await page
        .locator('.results-wrap')
        .evaluate((element) => element.scrollWidth - element.clientWidth);

      expect(hidden).toBe(0);
    });
  }

  test('filters results by country, team members included', async ({
    page,
  }) => {
    await page.goto('/pl/2026-2027/wisla/results/qualification-2026-12-04/');
    await page.waitForLoadState('load');

    const visible = page.locator('.results-table tbody tr:visible');
    const tag = page.locator('.js-nation-tag[data-nation="POL"]');
    const count = Number(
      await tag.locator('.nation-filter__count').textContent(),
    );

    expect(await visible.count()).toBeGreaterThan(count);
    await tag.click();
    await expect(visible).toHaveCount(count);

    // The choice is remembered: the Polish team and its four members.
    await page.goto('/pl/2026-2027/lillehammer/results/mixed-team-2026-11-20/');
    await expect(visible).toHaveCount(5);
  });

  test('sorts results by judge points and wind', async ({ page }) => {
    await page.goto('/pl/2026-2027/wisla/results/qualification-2026-12-04/');
    await page.waitForLoadState('load');

    const numbers = async (column: number): Promise<number[]> =>
      (
        await page
          .locator(`.results-table tbody td:nth-child(${column})`)
          .allTextContents()
      )
        .filter((text) => text.trim() !== '')
        .map((text) => Number.parseFloat(text.trim().replace(',', '.')));

    for (const [name, column] of [
      ['Noty', 4],
      ['Wiatr', 5],
    ] as const) {
      await page.getByRole('button', { name }).click();

      const values = await numbers(column);

      expect(values.length).toBeGreaterThan(60);
      expect(values).toEqual([...values].sort((a, b) => b - a));
    }
  });

  test('splits a competition into rounds and the final result', async ({
    page,
  }) => {
    await page.goto(
      '/pl/2026-2027/lillehammer/results/individual-2026-11-21-round-2/',
    );

    const rows = page.locator('.results-table tbody tr');

    await expect(rows).toHaveCount(30);
    await page.getByRole('link', { name: 'Wyniki konkursu' }).click();
    await expect(rows).toHaveCount(50);
    await expect(page.locator('.results-table th')).toHaveText([
      'Miejsce',
      'Zawodnik',
      '1. seria',
      '2. seria',
      'Punkty',
    ]);
  });

  test('folds every way to watch under one summary', async ({ page }) => {
    await openAt(page, '/pl/2026-2027/lillehammer/', BEFORE_SEASON);

    const mixed = page.locator('.competition[data-race="7794"]');
    const hbo = mixed.getByRole('link', { name: 'HBO Max' });

    await expect(hbo).toBeHidden();
    await mixed.getByText('Gdzie obejrzeć').click();
    await expect(hbo).toBeVisible();
    await expect(mixed.locator('.watch__name')).toHaveText([
      'Eurosport 1',
      'TTV',
    ]);
    await expect(mixed.locator('.watch')).toContainText(
      'Telewizja naziemnabezpłatnie',
    );
  });

  test('shows times in the time zone of the viewer', async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: 'Asia/Tokyo' });
    const page = await context.newPage();

    await page.goto('/en/2026-2027/lillehammer/');
    await expect(
      page.locator('.competition[data-race="7795"] time'),
    ).toHaveText('2026-11-22 00:50');
    await expect(page.locator('.js-time-zone')).toHaveText('Asia/Tokyo');
    await context.close();
  });

  test('shows only the date when the time is not announced', async ({
    page,
  }) => {
    await page.goto('/pl/2026-2027/lahti/');
    await expect(page.locator('.competition').first()).toContainText(
      'godzina nieznana',
    );
  });
});

test.describe('theme', () => {
  test('toggle switches the theme and survives a reload', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();

    await page.goto('/pl/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await context.close();
  });
});

test.describe('keyboard shortcuts', () => {
  test('"?" opens the cheat sheet and Escape restores focus', async ({
    page,
  }) => {
    await page.goto('/pl/');

    const opener = page.locator('#shortcuts-open');
    const dialog = page.locator('#shortcuts-dialog');

    await opener.focus();
    await page.keyboard.press('?');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('"s" opens the schedule and "t" toggles the theme', async ({ page }) => {
    await page.goto('/pl/');

    const before = await page.locator('html').getAttribute('data-theme');

    await page.keyboard.press('t');
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-theme',
      before ?? '',
    );
    await page.keyboard.press('s');
    await expect(page).toHaveURL(/\/pl\/2026-2027\/$/);
  });
});

test.describe('layout', () => {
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

test.describe('live favicon', () => {
  test('shows a red dot while a competition is on', async ({ page }) => {
    await openAt(page, '/pl/', DURING_FIRST_RACE);
    await expect(page.locator('#favicon')).toHaveAttribute(
      'href',
      /favicon-live\.svg$/,
    );
  });

  test('keeps the plain icon when nothing is on', async ({ page }) => {
    await openAt(page, '/pl/', BEFORE_SEASON);
    await page.waitForLoadState('load');
    await expect(page.locator('#favicon')).toHaveAttribute(
      'href',
      /\/favicon\.svg$/,
    );
  });
});

test.describe('competition links', () => {
  test('put where to watch below the other links', async ({ page }) => {
    await openAt(page, '/pl/2026-2027/lillehammer/', DURING_FIRST_RACE);

    const competition = page.locator('.competition[data-race="7795"]');
    const broadcasts = competition.locator('.watch');
    const others = competition.locator('.links__row');

    await expect(competition.locator('.button--primary')).toHaveCount(0);
    await expect(others.locator('.links__item').first()).toHaveText(
      /Wyniki na żywo/,
    );

    const first = await others.boundingBox();
    const last = await broadcasts.boundingBox();

    expect(first && last).toBeTruthy();
    if (first && last) {
      expect(last.y).toBeGreaterThan(first.y + first.height - 1);
      expect(last.x).toBeCloseTo(first.x, 0);
    }
  });
});
