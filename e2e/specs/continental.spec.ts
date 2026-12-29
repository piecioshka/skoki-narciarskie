import { expect, test, type Page } from '@playwright/test';

const ROOT = '/puchar-kontynentalny';
const BEFORE_BISCHOFSHOFEN = '2027-01-05T10:00:00Z';

async function chooseCup(page: Page, label: string): Promise<void> {
  // The menu works once the page script has run.
  await page.waitForLoadState('load');
  await page.locator('#cup-select').selectOption({ label });
}

test.describe('cup menu', () => {
  test('switches the home page there and back', async ({ page }) => {
    await page.goto('/');
    await chooseCup(page, 'Puchar Kontynentalny');
    await expect(page).toHaveURL(/\/puchar-kontynentalny\/$/);
    await expect(page.locator('#cup-select option:checked')).toHaveText(
      'Puchar Kontynentalny',
    );
    await chooseCup(page, 'Puchar Świata');
    await expect(page).toHaveURL(/:\d+\/$/);
  });

  test('keeps the page and the season', async ({ page }) => {
    await page.goto('/2025-2026/klasyfikacja/');
    await chooseCup(page, 'Puchar Kontynentalny');
    await expect(page).toHaveURL(
      /\/puchar-kontynentalny\/2025-2026\/klasyfikacja\/$/,
    );
  });

  test('shows the cup of the page after going back', async ({ page }) => {
    await page.goto('/');
    await chooseCup(page, 'Puchar Kontynentalny');
    await expect(page).toHaveURL(/kontynentalny/);
    await page.goBack();
    await expect(page.locator('#cup-select option:checked')).toHaveText(
      'Puchar Świata',
    );
  });

  test('fits the top bar on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 700 });
    await page.goto(`${ROOT}/`);
    await expect(page.locator('#cup-select')).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
});

test.describe('continental cup', () => {
  test('counts down to the next competition', async ({ page }) => {
    await page.clock.setFixedTime(new Date(BEFORE_BISCHOFSHOFEN));
    await page.goto(`${ROOT}/`);

    const next = page.locator('.js-next:visible');

    await expect(next.locator('.next__title')).toContainText('Bischofshofen');
    await expect(next.locator('.js-countdown-value')).toContainText('4 dni');
    await next.locator('.next__title-link').click();
    await expect(page).toHaveURL(`${ROOT}/2026-2027/bischofshofen/`);
  });

  test('stays in the cup through the top bar', async ({ page }) => {
    await page.goto(`${ROOT}/`);
    await page.locator('#standings-link').click();
    await expect(page).toHaveURL(`${ROOT}/2026-2027/klasyfikacja/`);
    await expect(page.locator('.table__row').first()).toBeVisible();
    await page.locator('#schedule-link').click();
    await expect(page).toHaveURL(`${ROOT}/2026-2027/`);
  });

  test('shows podiums and Poles with start numbers', async ({ page }) => {
    await page.goto(`${ROOT}/2026-2027/ruka/`);

    const first = page.locator('.competition').first();

    await expect(first.locator('.podium__place')).toHaveCount(3);
    await expect(
      first
        .locator('.people__item', { hasText: 'Maciej Kot' })
        .locator('.athletes__bib'),
    ).toHaveText('nr 27');
  });

  test('shows full results of every round', async ({ page }) => {
    await page.goto(`${ROOT}/2026-2027/stams/`);
    await page
      .locator('.competition')
      .first()
      .locator('a[href*="/wyniki/"]')
      .first()
      .click();
    await expect(page).toHaveURL(
      `${ROOT}/2026-2027/stams/wyniki/indywidualny-2026-09-19-seria-1/`,
    );

    const rows = page.locator('.results-table tbody tr');

    await expect(rows.first()).toContainText('Clemens Aigner');
    await expect(rows.first()).toContainText('116,0');
    await expect(rows.first()).toContainText('117,4');
    await page.getByRole('link', { name: 'Wyniki konkursu' }).click();
    // 57 athletes with a result and two disqualified.
    await expect(rows).toHaveCount(59);
    await expect(rows.first()).toContainText('251,3');
    await page.locator('.back-link').click();
    await expect(page).toHaveURL(`${ROOT}/2026-2027/stams/`);
  });

  test('sums up a finished event', async ({ page }) => {
    await page.goto(`${ROOT}/2026-2027/engelberg/`);
    await page.locator('#event-summary-link').click();
    await expect(page).toHaveURL(`${ROOT}/2026-2027/engelberg/podsumowanie/`);
    await expect(page.locator('[data-race]')).toHaveCount(2);

    // The winter standing, counted without the summer competitions.
    const cup = page.locator('[data-standing="cup"]');

    await expect(page.locator('#cup-title')).toHaveText(
      'Klasyfikacja generalna (zima)',
    );
    await expect(cup.locator('tbody tr').first()).toContainText('Lukas Haagen');
    await expect(cup.locator('tbody tr').first()).toContainText('665');
    await expect(page.locator('[data-list="flops"]')).toContainText(
      'dyskwalifikacja (źle zamontowane wiązanie)',
    );
    // The photo of the World Cup event with the same slug is not shown.
    await expect(page.locator('[data-event-photo]')).toHaveCount(0);

    await page.locator('[data-standing="nations-cup"] a').first().click();
    await expect(page).toHaveURL(`${ROOT}/kraje/aut/`);
  });

  test('links the summary from the schedule', async ({ page }) => {
    await page.goto(`${ROOT}/2026-2027/`);
    await expect(
      page.locator('[data-event="stams"] .event-card__summary'),
    ).toHaveAttribute('href', `${ROOT}/2026-2027/stams/podsumowanie/`);
    await expect(
      page.locator('[data-event="bischofshofen"] .event-card__summary'),
    ).toHaveCount(0);
  });

  test('switches between the rounds of one competition', async ({ page }) => {
    // Lahti held two individual competitions that day.
    await page.goto(
      `${ROOT}/2026-2027/lahti/wyniki/indywidualny-2026-12-09-nr-2/`,
    );
    await expect(page.locator('.season-switch__link')).toHaveText([
      'Wyniki 1. serii',
      'Wyniki 2. serii',
      'Wyniki konkursu',
    ]);
    await expect(page.locator('.results-table tbody tr').first()).toContainText(
      '256,7',
    );
  });

  test('has the schedule of every World Cup season', async ({ page }) => {
    await page.goto('/2026-2027/');

    const seasons = await page
      .locator('.season-switch__link')
      .allTextContents();

    await page.goto(`${ROOT}/2026-2027/`);
    await expect(page.locator('.season-switch__link')).toHaveText(
      seasons.map((season) => season.trim()),
    );
  });

  test('shows ages and portraits in the standings', async ({ page }) => {
    await page.goto(`${ROOT}/2025-2026/klasyfikacja/`);

    const rows = await page.locator('.table__row').count();

    // A few athletes have no portrait in any source and get their initials.
    expect(
      await page.locator('.table__row img.avatar').count(),
    ).toBeGreaterThan(rows * 0.8);
    expect(
      await page.locator('.table__row [data-birth]').count(),
    ).toBeGreaterThan(rows * 0.9);
  });

  test('hovering an athlete in the standings shows the card', async ({
    page,
  }) => {
    await page.goto(`${ROOT}/2025-2026/klasyfikacja/`);
    // The hover handler exists only once the page script has run.
    await page.waitForLoadState('load');
    await page
      .locator('.table__row', { hasText: 'Ben Bayer' })
      .locator('.person')
      .hover();

    const card = page.locator('#person-card');

    await expect(card.locator('.person-card__name')).toHaveText('Ben Bayer');
    await expect(card.locator('.person-card__photo')).toBeVisible();
    await expect(card).toContainText('Data urodzenia');
    await expect(card).toContainText('Najlepsze miejsce w PK');
  });

  test('has only links that stay in the cup', async ({ page }) => {
    await page.goto(`${ROOT}/`);

    const links = page.locator('.topbar__nav-link');

    await expect(links).toHaveText([
      'Terminarz',
      'Klasyfikacja',
      'Reprezentacje',
    ]);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /\/puchar-kontynentalny\//);
    }
  });

  test('has pages of nations with their athletes', async ({ page }) => {
    await page.goto(`${ROOT}/kraje/`);
    await expect(
      page.getByText('Punkty Pucharu Kontynentalnego'),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Polska' }).first().click();
    await expect(page).toHaveURL(`${ROOT}/kraje/pol/`);
    await expect(page.locator('#cup-select option:checked')).toHaveText(
      'Puchar Kontynentalny',
    );
    await expect(
      page
        .locator('section[aria-labelledby="athletes-title"] .table__row', {
          hasText: 'Aleksander Zniszczol',
        })
        .locator('td')
        .last(),
    ).toHaveText('1');
    // The other cup has the same nation.
    await chooseCup(page, 'Puchar Świata');
    await expect(page).toHaveURL(/:\d+\/kraje\/pol\/$/);
  });

  test('leads from the standings only to existing nation pages', async ({
    page,
    request,
  }) => {
    await page.goto(`${ROOT}/2026-2027/klasyfikacja/`);

    const links = await page
      .locator('.table a[href*="/kraje/"]')
      .evaluateAll((items) => [
        ...new Set(items.map((item) => item.getAttribute('href') ?? '')),
      ]);

    expect(links.length).toBeGreaterThan(5);
    for (const link of links) {
      expect((await request.get(link)).status(), link).toBe(200);
    }
  });
});
