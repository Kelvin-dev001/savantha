import { test, expect } from '@playwright/test';

/**
 * Phase 9.0: the client's mark in the header and the lockup in the footer
 * (docs/prompts/PHASE-9-0-LOGO.md). The gold artwork may only show on ink.
 */
const bare = '.site-header .brand__img--bare';
const chip = '.site-header .brand__img--chip';
const opacity = (page: import('@playwright/test').Page, sel: string) =>
  page.locator(sel).evaluate((el) => Number(getComputedStyle(el).opacity));

test('header: bare mark over the ink hero, ink chip once the header is ivory', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect.poll(() => opacity(page, bare)).toBe(1);
  await expect.poll(() => opacity(page, chip)).toBe(0);

  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(page.locator('.site-header')).toHaveAttribute('data-scrolled', 'true');
  await expect.poll(() => opacity(page, bare)).toBe(0);
  await expect.poll(() => opacity(page, chip)).toBe(1);

  // Decorative beside the typeset name: the link is still named by the company.
  await expect(page.locator('.site-header .brand img[alt=""]')).toHaveCount(2);
  await expect(page.locator('.site-header .brand')).toContainText('Savantho');
  const box = await page.locator(`${chip} img`).boundingBox();
  expect(box?.height).toBe(36);
});

test('header: chip only on pages with an ivory header', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/about');
  await expect(page.locator(bare)).toHaveCount(0); // never shown, so never downloaded
  await expect.poll(() => opacity(page, chip)).toBe(1);
});

test('footer and About: transparent lockup through astro:assets, on ink', async ({ page }) => {
  await page.goto('/about');
  for (const sel of ['.footer-logo', '.letterhead__logo']) {
    const pic = page.locator(`${sel} picture`);
    await expect(pic.locator('source[type="image/avif"]')).toHaveCount(1);
    await expect(pic.locator('img')).toHaveAttribute('src', /^\/_astro\/logo-lockup\./);
  }
  await expect(page.locator('.footer-logo img')).toHaveAttribute(
    'alt',
    'Savantho Consultancy Limited, home',
  );
  // Nothing served from the old public/ rasters or the supplied originals.
  const html = await page.content();
  expect(html).not.toMatch(/logo-full-ink|\/pictures\//);
});
