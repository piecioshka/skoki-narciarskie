import { expect, test } from '@playwright/test';

test.describe('event photo', () => {
  test('an event page shows a competition photo with its credit', async ({
    page,
  }) => {
    await page.goto('/pl/2026-2027/ruka/');

    const photo = page.locator('[data-event-photo="ruka"]');

    await expect(photo.locator('img')).toBeVisible();
    await expect(photo.locator('img')).toHaveAttribute(
      'alt',
      /Rukatunturi.*2016/,
    );
    await expect(photo.locator('figcaption')).toContainText('Zdjęcie:');
    await expect(photo.getByRole('link')).toHaveAttribute(
      'href',
      /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
    );
    // The photo stands between the header and the program.
    await expect(
      page.locator('.event-header + [data-event-photo] + .section'),
    ).toHaveCount(1);
  });

  test('the caption follows the page language', async ({ page }) => {
    await page.goto('/en/2026-2027/lillehammer/');
    await expect(
      page.locator('[data-event-photo="lillehammer"] figcaption'),
    ).toContainText('Jarkko Määttä in the qualification in Lillehammer');
  });

  test('the same photo serves earlier seasons of the event', async ({
    page,
  }) => {
    await page.goto('/pl/2025-2026/ruka/');
    await expect(page.locator('[data-event-photo="ruka"] img')).toBeVisible();
  });

  test('an event without a free photo shows none', async ({ page }) => {
    await page.goto('/pl/2026-2027/oberstdorf/');
    await expect(page.locator('[data-event-photo]')).toHaveCount(0);
  });

  test('the summary shows the event photo instead of the hill', async ({
    page,
  }) => {
    await page.goto('/pl/2026-2027/ruka/summary/');
    await expect(page.locator('[data-event-photo="ruka"] img')).toBeVisible();
    await expect(page.locator('.summary-header__photo')).toHaveCount(0);
  });

  test('the credits list the event photos', async ({ page }) => {
    await page.goto('/pl/credits/');
    await expect(
      page.locator('.table__row', { hasText: 'Timo Newton-Syms' }),
    ).toHaveCount(1);
  });

  test('the photo fits a 400 px wide screen', async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 800 });
    await page.goto('/pl/2026-2027/ruka/');

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});
