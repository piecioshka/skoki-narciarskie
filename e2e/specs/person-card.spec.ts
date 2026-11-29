import { expect, test } from '@playwright/test';

test.describe('person card', () => {
  test('hovering an athlete in the standings shows the card', async ({
    page,
  }) => {
    await page.goto('/pl/2025-2026/standings/');
    // The hover handler exists only once the page script has run.
    await page.waitForLoadState('load');

    const card = page.locator('#person-card');
    const row = page.locator('.table__row', { hasText: 'Kamil Stoch' });

    await expect(card).toBeHidden();
    await row.locator('.person').hover();
    await expect(card).toBeVisible();
    await expect(card.locator('.person-card__name')).toHaveText('Kamil Stoch');
    await expect(card.locator('.person-card__country')).toContainText('Polska');
    await expect(card.locator('.person-card__photo')).toBeVisible();
    await expect(
      card.locator('.person-card__fact', { hasText: 'Data urodzenia' }),
    ).toContainText('1987-05-25');
    await expect(
      card.locator('.person-card__fact', { hasText: 'Kryształowe Kule' }),
    ).toContainText('2');

    await page.locator('.topbar__logo').hover();
    await expect(card).toBeHidden();
  });

  test('the card stays inside the viewport and next to the name', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 400, height: 700 });
    await page.goto('/pl/2025-2026/standings/');
    await page.waitForLoadState('load');

    const person = page.locator('.table__row .person').last();

    // With the name at the bottom edge there is no room under it.
    await person.evaluate((node) => node.scrollIntoView({ block: 'end' }));
    await person.hover();

    const card = page.locator('#person-card');

    await expect(card).toBeVisible();

    const box = await card.boundingBox();
    const anchor = await person.boundingBox();

    expect(box).not.toBeNull();
    expect(anchor).not.toBeNull();
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(400);
    expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(700);
    // So the card flips above the name.
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
      (anchor?.y ?? 0) + 1,
    );
  });

  test('keyboard focus shows the card and Escape hides it', async ({
    page,
  }) => {
    await page.goto('/en/2025-2026/standings/');
    await page.waitForLoadState('load');

    const card = page.locator('#person-card');

    await page
      .locator('.table__row', { hasText: 'Kamil Stoch' })
      .getByRole('link', { name: 'Kamil Stoch' })
      .focus();
    await expect(card).toBeVisible();
    await expect(
      card.locator('.person-card__fact', { hasText: 'Born' }),
    ).toContainText('1987-05-25');
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
  });

  test('a coach gets a card with the teams led', async ({ page }) => {
    await page.goto('/pl/nations/pol/');
    await page.waitForLoadState('load');
    await page.locator('.js-season-select').selectOption('2010-2011');

    const coach = page.locator('.season-panel:not([hidden]) .coach .person');

    await coach.hover();
    await expect(page.locator('#person-card')).toContainText('Łukasz Kruczek');
    await expect(page.locator('#person-card')).toContainText('Trener główny');
  });

  test('standings have a birth date column, hidden on a narrow screen', async ({
    page,
  }) => {
    await page.goto('/pl/2025-2026/standings/');

    const row = page.locator('.table__row', { hasText: 'Kamil Stoch' });
    const header = page.getByRole('columnheader', { name: 'Data urodzenia' });

    await expect(header).toBeVisible();
    await expect(row.locator('.table__cell--date')).toHaveText('1987-05-25');
    await page.setViewportSize({ width: 400, height: 700 });
    await expect(header).toBeHidden();
    await expect(row.locator('.table__cell--date')).toBeHidden();
  });
});
