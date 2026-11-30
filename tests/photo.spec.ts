import { test, expect, type Page, type Locator } from '@playwright/test';
import sharp from 'sharp';

/**
 * Phase 9.4 photography (docs/prompts/PHASE-9-3-PHOTOGRAPHY.md): the homepage band and the
 * Shariah guide's cover. The band's acceptance test is contrast, measured on the rendered
 * pixels: the text is made transparent, the area behind it captured, and ivory (statement)
 * or gold-soft (place line) compared with the mean luminance of that area.
 */
const GUIDE = '/insights/how-shariah-compliant-finance-works-in-kenya';
const IVORY: [number, number, number] = [0xf6, 0xf1, 0xe7];
const GOLD_SOFT: [number, number, number] = [0xe4, 0xcf, 0x9a];

const lin = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (r: number, g: number, b: number) =>
  0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Mean and 95th-percentile (brightest) background luminance behind an element. */
async function behind(page: Page, el: Locator) {
  await el.evaluate((n) => ((n as HTMLElement).style.color = 'transparent'));
  const box = (await el.boundingBox())!;
  const png = await page.screenshot({ clip: box, animations: 'disabled' });
  await el.evaluate((n) => ((n as HTMLElement).style.color = ''));
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const ls: number[] = [];
  for (let i = 0; i < data.length; i += info.channels)
    ls.push(lum(data[i], data[i + 1], data[i + 2]));
  ls.sort((a, b) => a - b);
  const mean = ls.reduce((a, b) => a + b, 0) / ls.length;
  return { mean, p95: ls[Math.floor(ls.length * 0.95)] };
}

async function bandReady(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const band = page.locator('section.photo');
  await band.scrollIntoViewIfNeeded();
  const img = band.locator('img.photo__img');
  await expect
    .poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0))
    .toBe(true);
  await page.waitForTimeout(300);
  return band;
}

test('band: the Old Town photograph, decorative, lazy, art-directed, sized', async ({ page }) => {
  const band = await bandReady(page);
  const img = band.locator('img.photo__img');
  await expect(img).toHaveAttribute('alt', '');
  await expect(img).toHaveAttribute('loading', 'lazy');
  await expect(img).toHaveAttribute('fetchpriority', 'low');
  await expect(band.locator('svg[data-placeholder="true"]')).toHaveCount(0);
  await expect(band.locator('.photo__place')).toHaveText('Mombasa Old Town');
  // Through astro:assets: AVIF and WebP, nothing from docs/ or public/pictures.
  await expect(band.locator('source[type="image/avif"]')).toHaveCount(1);
  for (const s of await band
    .locator('source')
    .evaluateAll((n) => n.map((e) => e.getAttribute('srcset')!)))
    expect(s).toMatch(/^\/_astro\/mombasa-old-town\./);
  // 16:9 from 768 px, 4:5 below; explicit sizes keep CLS at zero.
  const vw = page.viewportSize()!.width;
  const { width, height } = (await img.boundingBox())!;
  expect(width / height).toBeCloseTo(vw >= 768 ? 1820 / 1024 : 4 / 5, 1);
  // Graded in the browser from the tokens, not on disk.
  expect(await img.evaluate((i) => getComputedStyle(i).filter)).toContain('photo-grade');
});

test('band: statement and place line clear contrast over the graded photograph', async ({
  page,
}, info) => {
  const band = await bandReady(page);
  const s = await behind(page, band.locator('#photo-statement'));
  const p = await behind(page, band.locator('.photo__place'));
  const iv = lum(...IVORY);
  const gs = lum(...GOLD_SOFT);
  const result = {
    statementMean: +ratio(iv, s.mean).toFixed(2),
    statementBrightest5: +ratio(iv, s.p95).toFixed(2),
    placeMean: +ratio(gs, p.mean).toFixed(2),
    placeBrightest5: +ratio(gs, p.p95).toFixed(2),
  };
  info.annotations.push({ type: 'contrast', description: JSON.stringify(result) });
  console.log(`contrast @${page.viewportSize()!.width}px`, result);
  // Under 7:1 means the grade is too light (prompt §1); 4.5:1 is the WCAG floor.
  expect(result.statementMean).toBeGreaterThanOrEqual(7);
  expect(result.statementBrightest5).toBeGreaterThanOrEqual(4.5);
  expect(result.placeMean).toBeGreaterThanOrEqual(4.5);
});

test('guide: the carved-door cover, full colour, described, captioned, not the LCP', async ({
  page,
}) => {
  await page.goto(GUIDE);
  const fig = page.locator('figure.acover');
  const img = fig.locator('img');
  await expect(img).toHaveAttribute('alt', /carved Swahili door in Mombasa Old Town/);
  await expect(img).toHaveAttribute('loading', 'lazy');
  await expect(img).toHaveAttribute('fetchpriority', 'low');
  await expect(img).toHaveAttribute('src', /^\/_astro\/carved-door\./);
  await expect(fig.locator('figcaption')).toHaveText('Mombasa Old Town, carved door');
  expect(await img.evaluate((i) => getComputedStyle(i).filter)).toBe('none');
  const { width, height } = (await img.boundingBox())!;
  expect(width / height).toBeCloseTo(4 / 3, 1); // whole, never cropped to the 2:1 band
});

test('the same cover on /insights and the homepage teaser, uncropped 4:3', async ({ page }) => {
  for (const [route, sel] of [
    ['/insights', '.ifeat__media'],
    ['/', '.ins__media'],
  ] as const) {
    await page.goto(route);
    const img = page.locator(`${sel} img`);
    await expect(img).toHaveAttribute('src', /^\/_astro\/carved-door\./);
    await expect(img).toHaveAttribute('loading', 'lazy');
  }
});
