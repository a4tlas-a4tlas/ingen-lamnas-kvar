import { expect, test } from '@playwright/test';

/** The paper diorama on Dalen's road: turned on from the board, played on, and turned off again. */
test('the road as a paper diorama: lead an animal by its lane on the 3D board, then back to flat', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?debug');
  await page.getByRole('button', { name: 'Börja vandringen' }).click();
  await page.locator('.cast-option[data-cast="dalensSista"] .btn').click();
  await page.locator('.verse-card').first().click();
  await page.getByRole('button', { name: /Svär eden/ }).click();
  await page.locator('.onward .btn').first().click();
  await page.getByRole('button', { name: 'Jag förstår' }).click();

  // On: the canvas takes the place of the flat backdrop, and every name stands within the scene.
  await page.getByRole('button', { name: 'Diorama' }).click();
  const scene = page.locator('.scene.diorama');
  // Software WebGL in CI draws a frame in about half a second: give the board time to come up.
  await expect(scene.locator('canvas')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.scene-bg')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => 'ilkDiorama' in window)).toBe(true);
  const box = (await scene.boundingBox())!;
  for (const t of await page.locator('.token:not(.gone)').all()) {
    const b = (await t.boundingBox())!;
    expect(b.x + b.width / 2).toBeGreaterThan(box.x);
    expect(b.x + b.width / 2).toBeLessThan(box.x + box.width);
    expect(b.y + b.height).toBeLessThan(box.y + box.height);
  }

  // Lead one of us: tap them, then tap the first lane where it lies on the paper.
  const mover = page.locator('.token.can-move').first();
  const id = await mover.getAttribute('data-animal');
  const before = (await page.locator(`.token[data-animal="${id}"]`).boundingBox())!;
  await mover.click();
  const lane = await page.evaluate(() => (window as unknown as { ilkDiorama: { zoneCenter: (z: string) => { x: number; y: number } } }).ilkDiorama.zoneCenter('lane1'));
  await page.mouse.click(lane.x, lane.y);
  await expect(page.locator(`.token[data-animal="${id}"]`)).toHaveClass(/walking/);
  await expect.poll(async () => (await page.locator(`.token[data-animal="${id}"]`).boundingBox())!.y).toBeLessThan(before.y - 10);

  // Off: the flat board is back, and the choice is remembered.
  await page.getByRole('button', { name: 'Platt' }).click();
  await expect(page.locator('.scene-bg')).toHaveCount(1);
  await expect(page.locator('.scene canvas')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('ingen-lamnas-kvar/diorama'))).toBe('off');
  expect(errors).toEqual([]);
});
