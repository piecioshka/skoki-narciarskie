import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { seasonSchema } from '../../src/lib/schema';

// The hourly workflow adds results during the season, so the event without
// results comes from the data instead of being named here.
const withResults = new Set(
  readdirSync('src/data/results/2026-2027').map((file) =>
    Number.parseInt(file, 10),
  ),
);
const pendingSlug = seasonSchema
  .parse(JSON.parse(readFileSync('src/data/seasons/2026-2027.json', 'utf8')))
  .events.find((event) =>
    event.competitions.every(
      (competition) =>
        competition.fisRaceId === null ||
        !withResults.has(competition.fisRaceId),
    ),
  )?.slug;

test.describe('event summary', () => {
  test('a finished event links to its summary', async ({ page }) => {
    await page.goto('/2026-2027/ruka/');
    await page.getByRole('link', { name: 'Podsumowanie zawodów' }).click();
    await expect(page).toHaveURL(/\/2026-2027\/ruka\/podsumowanie\/$/);
    await expect(
      page.getByRole('heading', { name: 'Podsumowanie: Ruka' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'Program zawodów' }).click();
    await expect(page).toHaveURL(/\/2026-2027\/ruka\/$/);
  });

  test('the schedule has a summary button on finished events only', async ({
    page,
  }) => {
    await page.goto('/2026-2027/');

    const ruka = page.locator('.event-card[data-event="ruka"]');

    if (pendingSlug) {
      const pending = page.locator(`.event-card[data-event="${pendingSlug}"]`);

      await expect(pending).toHaveCount(1);
      await expect(pending.locator('.event-card__summary')).toHaveCount(0);
    }
    await expect(ruka.locator('.event-card__summary')).toHaveText(
      'Podsumowanie',
    );
    await ruka
      .getByRole('link', { name: 'Podsumowanie zawodów: Ruka' })
      .click();
    await expect(page).toHaveURL(/\/2026-2027\/ruka\/podsumowanie\/$/);
  });

  for (const width of [400, 1440]) {
    test(`the schedule fits a ${width} px wide screen with the button`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/2026-2027/');

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );

      expect(overflow).toBeLessThanOrEqual(0);
      await expect(
        page.locator('.event-card[data-event="ruka"] .event-card__summary'),
      ).toBeVisible();
    });
  }

  test('an event without results has no summary', async ({ page }) => {
    test.skip(!pendingSlug, 'every event of the season has results');
    await page.goto(`/2026-2027/${pendingSlug}/`);
    await expect(
      page.getByRole('link', { name: 'Podsumowanie zawodów' }),
    ).toHaveCount(0);

    const response = await page.goto(`/2026-2027/${pendingSlug}/podsumowanie/`);

    expect(response?.status()).toBe(404);
  });

  test('shows winners, Poles, standings, flops and marks', async ({ page }) => {
    await page.goto('/2026-2027/ruka/podsumowanie/');

    const winners = page.locator('[data-race="7802"]');

    await expect(winners).toContainText('Konkurs indywidualny, 2026-11-28');
    await expect(winners.locator('.summary-podium__place')).toHaveCount(3);
    await expect(
      winners.locator('.summary-podium__place').first(),
    ).toContainText('Stephan Embacher');
    await expect(winners).toContainText('304,8 pkt');
    await expect(winners).toContainText('Przewaga zwycięzcy: 6,9 pkt');

    const poles = page.locator('[data-home="7802"]');

    await expect(poles.locator('.table__row').first()).toContainText(
      'Kacper Tomasiak',
    );
    await expect(poles.locator('.table__row').first()).toContainText(
      '139,5 m / 128,0 m',
    );
    // Names come with diacritics although FIS prints plain ASCII.
    await expect(poles).toContainText('Paweł Wąsek');

    const nations = page.locator('[data-standing="nations-cup"]');

    await expect(nations.locator('.table__row--home')).toContainText('Polska');
    await expect(nations.locator('.table__row--home')).toContainText('+36');
    await expect(
      nations.locator('.table__row', { hasText: 'Szwajcaria' }),
    ).toContainText('▲ 1');
    await expect(page.locator('[data-standing="cup"] .table__row')).toHaveCount(
      10,
    );

    const flops = page.locator('[data-list="flops"]');

    await expect(flops.locator('th')).toHaveText([
      'Zawodnik',
      'Wpadka',
      'Konkurs',
    ]);
    await expect(
      flops.locator('.table__row', { hasText: 'Raffael Zimmermann' }),
    ).toContainText('nie przeszedł kwalifikacji (56. miejsce)');
    await expect(
      flops.locator('.table__row', { hasText: 'Henry Loher' }),
    ).toContainText('dyskwalifikacja (za długie narty)');
    await expect(
      page.locator('[data-list="marks"] .table__row').first(),
    ).toContainText('57,0');
  });

  test('greys out the highest and the lowest mark of a jump', async ({
    page,
  }) => {
    await page.goto('/2026-2027/ruka/podsumowanie/');

    // Langmo, 2026-11-29: 18,5 19,0 18,5 17,5 19,0.
    const marks = page
      .locator('[data-list="marks"] .table__row', { hasText: 'Langmo' })
      .locator('.judge-marks__mark');

    await expect(marks).toHaveText(['18,5', '19,0', '18,5', '17,5', '19,0']);

    // The five marks stand in one line.
    const tops = await marks.evaluateAll((nodes) =>
      nodes.map((node) => Math.round(node.getBoundingClientRect().top)),
    );

    expect(new Set(tops).size).toBe(1);
    await expect(
      page
        .locator('[data-list="marks"] .table__row', { hasText: 'Langmo' })
        .locator('.judge-marks__mark--dropped'),
    ).toHaveText(['19,0', '17,5']);
    for (const row of await page
      .locator('[data-list="marks"] .table__row')
      .all()) {
      await expect(row.locator('.judge-marks__mark--dropped')).toHaveCount(2);
    }
  });

  test('dims the Poles who did not get through a qualification', async ({
    page,
  }) => {
    await page.goto('/2026-2027/ruka/podsumowanie/');

    const rows = page.locator('[data-home="7801"] .table__row');
    const out = page.locator('[data-home="7801"] .table__row--out');

    await expect(rows).toHaveCount(6);
    await expect(out).toHaveCount(3);
    for (const row of await out.all()) {
      await expect(row).toContainText('bez awansu');
      await expect(row.locator('.table__cell').first()).toHaveCSS(
        'opacity',
        '0.55',
      );
    }
    await expect(rows.first()).not.toContainText('bez awansu');
    await expect(rows.first().locator('.table__cell').first()).toHaveCSS(
      'opacity',
      '1',
    );
  });

  test('dims the Poles outside the top 30 of a competition', async ({
    page,
  }) => {
    await page.goto('/2026-2027/wisla/podsumowanie/');

    const rows = page.locator('[data-home="7805"] .table__row');
    const out = page.locator('[data-home="7805"] .table__row--out');

    await expect(rows).toHaveCount(6);
    await expect(out).toHaveCount(4);
    for (const row of await out.all()) {
      await expect(row).toContainText('poza trzydziestką');
      await expect(row.locator('.table__cell').first()).toHaveCSS(
        'opacity',
        '0.55',
      );
    }
    // The 30th place still jumps in the final round.
    await expect(rows.nth(1)).not.toHaveClass(/table__row--out/);
  });

  test('lists the teams that reached the final round', async ({ page }) => {
    await page.goto('/2026-2027/titisee-neustadt/podsumowanie/');

    const teams = page.getByRole('table', {
      name: 'Drużyny w II serii',
    });
    const rows = teams.locator('tbody .table__row');

    await expect(rows).toHaveCount(8);
    await expect(rows.first()).toContainText('Austria');
    await expect(rows.first()).toContainText('1086,9');
    await expect(teams.locator('.table__row--home')).toContainText('Polska');
    // Ninth after the first round.
    await expect(teams).not.toContainText('Finlandia');
  });

  test('marks a new row in yellow', async ({ page }) => {
    await page.goto('/2026-2027/wisla/podsumowanie/');

    const fresh = page.locator('[data-standing] .move--new').first();

    await expect(fresh).toHaveText('nowy');
    await expect(fresh).toHaveCSS('color', 'rgb(161, 98, 7)');
  });

  test('marks an unchanged place with a bold dash', async ({ page }) => {
    await page.goto('/2026-2027/wisla/podsumowanie/');

    const same = page.locator('[data-standing="cup"] .move--same').first();

    await expect(same).toHaveText('-');
    await expect(same).toHaveAttribute('aria-label', 'bez zmian');
    await expect(same).toHaveCSS('font-weight', '800');
    await expect(page.locator('[data-standing="cup"]')).not.toContainText(
      'bez zmian',
    );
    // FIS reasons are translated from English.
    await expect(page.locator('[data-list="flops"]')).toContainText(
      'brak etykiety homologacji na kasku',
    );
  });

  test('colors the climbs green and the drops red', async ({ page }) => {
    await page.goto('/2026-2027/ruka/podsumowanie/');

    const climb = page.locator('[data-list="climbs"] .summary-list__item');
    const drop = page.locator('[data-list="drops"] .summary-list__item');

    await expect(climb.first()).toContainText('▲ 14');
    await expect(climb.first()).toContainText('Artti Aigro');
    await expect(drop.first()).toContainText('▼ 26');
    await expect(drop.first()).toContainText('Isak Andreas Langmo');
    await expect(drop.first()).toContainText('z 4. na 30. miejsce');
    await expect(climb.first().locator('.move--up')).toHaveText('▲ 14');
    await expect(drop.first().locator('.move--down')).toHaveText('▼ 26');

    // The athletes card stands before the climbs and the drops.
    await expect(
      page.locator('#facts-title ~ .summary-grid > .summary-card'),
    ).toHaveText([/Najdłuższe skoki/, /Zawodnicy/, /awanse/, /spadki/]);

    const colors = await page.evaluate(() =>
      ['.move--up', '.move--down'].map(
        (selector) =>
          getComputedStyle(
            document.querySelector(`[data-list] ${selector}`) ?? document.body,
          ).color,
      ),
    );

    expect(colors[0]).not.toBe(colors[1]);
  });

  for (const width of [400, 1440]) {
    test(`fits a ${width} px wide screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/2026-2027/lillehammer/podsumowanie/');

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
