import { expect, test } from '@playwright/test';

test.describe('person card', () => {
  test('hovering an athlete in the standings shows the card', async ({
    page,
  }) => {
    await page.goto('/2025-2026/klasyfikacja/');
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
    await page.goto('/2025-2026/klasyfikacja/');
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
    await page.goto('/2025-2026/klasyfikacja/');
    await page.waitForLoadState('load');

    const card = page.locator('#person-card');

    await page
      .locator('.table__row', { hasText: 'Kamil Stoch' })
      .getByRole('link', { name: 'Kamil Stoch' })
      .focus();
    await expect(card).toBeVisible();
    await expect(
      card.locator('.person-card__fact', { hasText: 'Data urodzenia' }),
    ).toContainText('1987-05-25');
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
  });

  test('a coach gets a card with the teams led', async ({ page }) => {
    await page.goto('/kraje/pol/');
    await page.waitForLoadState('load');
    await page.locator('.js-season-select').selectOption('2010-2011');

    const coach = page.locator('.season-panel:not([hidden]) .coach .person');

    await coach.hover();
    await expect(page.locator('#person-card')).toContainText('Łukasz Kruczek');
    await expect(page.locator('#person-card')).toContainText('Trener główny');
  });

  test('a finished season shows the age at its end', async ({ page }) => {
    await page.goto('/2025-2026/klasyfikacja/');

    const row = page.locator('.table__row', { hasText: 'Kamil Stoch' });
    const header = page.getByRole('columnheader', { name: 'Wiek' });
    const age = row.locator('[data-birth]');

    await expect(header).toBeVisible();
    await expect(header).toHaveAttribute('title', 'Wiek na koniec sezonu');
    // Born 1987-05-25, the season ended on 2026-03-31.
    await expect(age).toHaveText('38');
    await expect(age).toHaveAttribute('title', '1987-05-25');
    await page.setViewportSize({ width: 400, height: 700 });
    await expect(header).toBeHidden();
    await expect(age).toBeHidden();
  });

  test('the running season shows the age of today', async ({ page }) => {
    // Stephan Embacher was born on 2006-01-12.
    await page.clock.setFixedTime(new Date('2027-01-11T12:00:00'));
    await page.goto('/2026-2027/klasyfikacja/');

    const age = page
      .locator('.table__row', { hasText: 'Stephan Embacher' })
      .locator('[data-birth]');

    await expect(
      page.getByRole('columnheader', { name: 'Wiek' }),
    ).toHaveAttribute('title', 'Wiek dzisiaj');
    await expect(age).toHaveText('20');
    await page.clock.setFixedTime(new Date('2027-01-12T12:00:00'));
    await page.reload();
    await expect(age).toHaveText('21');
  });

  test('the standings sort by age and back by rank', async ({ page }) => {
    await page.goto('/2025-2026/klasyfikacja/');
    await page.waitForLoadState('load');

    const rank = page.getByRole('columnheader', { name: 'Miejsce' });
    const age = page.getByRole('columnheader', { name: 'Wiek' });
    const ages = async (): Promise<number[]> =>
      (await page.locator('.table__row [data-birth]').allTextContents())
        .filter((text) => /^\d+$/.test(text))
        .map(Number);
    const firstRank = page.locator('.table__row').first().locator('td').first();

    await expect(rank).toHaveAttribute('aria-sort', 'ascending');
    await expect(age).not.toHaveAttribute('aria-sort');
    // Every sortable column shows its pictogram before any click.
    await expect(age.locator('.sort-button__icon--none')).toBeVisible();
    await expect(rank.locator('.sort-button__icon--asc')).toBeVisible();

    await age.getByRole('button').click();
    await expect(age).toHaveAttribute('aria-sort', 'ascending');
    await expect(rank).not.toHaveAttribute('aria-sort');

    const youngestFirst = await ages();

    expect(youngestFirst).toEqual([...youngestFirst].sort((a, b) => a - b));
    expect(youngestFirst.length).toBeGreaterThan(50);

    await age.getByRole('button').click();
    await expect(age).toHaveAttribute('aria-sort', 'descending');
    await expect(age.locator('.sort-button__icon--desc')).toBeVisible();

    const oldestFirst = await ages();

    expect(oldestFirst).toEqual([...oldestFirst].sort((a, b) => b - a));

    await rank.getByRole('button').click();
    await expect(firstRank).toHaveText('1');
    await expect(page.locator('.table__row').first()).toContainText(
      'Domen Prevc',
    );
  });
});
