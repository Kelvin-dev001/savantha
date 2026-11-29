import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { routes } from './support/routes';

/**
 * Phase 9.2: the Mansa-X page, the risk-warning rule, the homepage credentials band and the
 * Shariah fund clause. Compliance rules from CLAUDE.md and docs/prompts/PHASE-9-2.md.
 */
const FUND = '/services/mansa-x-special-fund';
const DIST = 'dist/client';

const mainText = async (page: import('@playwright/test').Page) =>
  (await page.locator('main').innerText()).replace(/\s+/g, ' ');

test('fund page: particulars, who it is not for, commission, sources, risk', async ({ page }) => {
  await page.goto(FUND);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Mansa-X Special Fund');
  await expect(page.locator('.fh__fact')).toHaveCount(5);

  // "Who this is not for" comes before "Who it may suit", and has at least five lines.
  expect(await page.locator('#not-for .nf__item').count()).toBeGreaterThanOrEqual(5);
  const order = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(order.indexOf('not-for')).toBeLessThan(order.indexOf('suits'));

  const text = await mainText(page);
  expect(text).toContain('Standard Investment Bank pays us a commission');
  expect(text).toContain('never Savantho');
  expect(text).not.toMatch(
    /\blargest\b|market share|above[\s-]average|\bAUM\b|assets under management/i,
  );

  // Every published fund fact names its source.
  const rows = page.locator('.ft__row');
  expect(await rows.count()).toBeGreaterThanOrEqual(8);
  for (const row of await rows.all())
    expect(await row.locator('.ft__src-link').count()).toBeGreaterThanOrEqual(1);

  // A % may appear only in the charges ledger, never as a return figure elsewhere.
  const outsideTerms = await page.locator('main').evaluate((m) =>
    [...m.querySelectorAll(':scope > *')]
      .filter((el) => !el.matches('#terms'))
      .map((el) => (el as HTMLElement).innerText)
      .join(' '),
  );
  expect(outsideTerms).not.toMatch(/\d\s?%/);

  // Full risk warning and the in-page disclaimer.
  await expect(page.locator('.risk-warning--full')).toHaveCount(1);
  await expect(page.locator('.risk-warning--full')).toContainText('Your capital is at risk.');
  await expect(page.locator('.dnote')).toHaveCount(1);

  // Text only: no SIB or Mansa-X marks (clause 13.5).
  await expect(page.locator('main img')).toHaveCount(0);
  await expect(page.locator('main svg[role="img"]')).toHaveCount(0);
});

test('fund page: FAQPage about the fund, not in the offer catalogue', () => {
  const html = readFileSync(join(DIST, 'services/mansa-x-special-fund/index.html'), 'utf8');
  const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((m) => JSON.parse(m[1]!)['@graph'] as Record<string, unknown>[])
    .filter(Boolean);
  const pageNode = graph.find((n) => n['@type'] === 'FAQPage')!;
  expect(pageNode).toBeTruthy();
  expect(pageNode.about).toMatchObject({
    '@type': 'InvestmentFund',
    name: 'Mansa-X Special Fund',
    provider: { name: 'Standard Investment Bank Limited' },
  });
  const org = graph.find((n) => [n['@type']].flat().includes('Organization'))!;
  expect(JSON.stringify(org.hasOfferCatalog)).not.toContain('Mansa-X');
});

// docs/prompts/PHASE-9-2.md §2: any page whose own content names Mansa-X carries a risk
// warning, except the pages that mention it only in passing. The site-wide disclaimer
// (footer and the in-page .dnote) is not "own content", and neither is the credentials band
// (a credit line that names the fund and links to its page; Phase 9.3).
// /services: the hub's annex row names the fund only as a link to its page.
const PASSING = new Set(['/', '/about', '/disclaimer', '/faq', '/services']);
// eslint-disable-next-line no-empty-pattern -- Playwright needs the fixtures argument
test('every page that discusses Mansa-X carries a risk warning', ({}, info) => {
  test.skip(info.project.name !== 'desktop', 'Reads the build; runs once.');
  for (const route of routes()) {
    if (PASSING.has(route)) continue;
    const file = join(DIST, route === '/' ? '' : route, 'index.html');
    const html = readFileSync(file, 'utf8');
    const main = (html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '')
      .replace(/<aside[^>]*class="[^"]*\bdnote\b[\s\S]*?<\/aside>/g, '')
      .replace(/<aside[^>]*class="[^"]*\brisk-warning\b[\s\S]*?<\/aside>/g, '')
      .replace(/<section[^>]*class="[^"]*\bcred\b[\s\S]*?<\/section>/g, '');
    if (!/Mansa-X/.test(main)) continue;
    expect(html, `${route} names Mansa-X without a risk warning`).toMatch(
      /class="[^"]*risk-warning/,
    );
  }
});

// Phase 9.3 (docs/prompts/PHASE-9-2-CREDENTIALS-AND-IMAGERY.md §A).
test('credentials band: four facts as a <dl>, text only, under the hero', async ({ page }) => {
  await page.goto('/');
  const band = page.locator('section.cred');
  await expect(band).toHaveAttribute('aria-labelledby', 'cred-title');
  await expect(band.locator('dl > div')).toHaveCount(4);
  await expect(band.locator('dl > div > dt')).toHaveCount(4);
  await expect(band).toContainText(
    'Appointed Independent Financial Advisor for Standard Investment Bank',
  );
  await expect(band).toContainText(
    'CISI Level 2, Chartered Institute for Securities and Investment',
  );
  await expect(band).toContainText('PVT-QQ1ORKDE');
  await expect(band).toContainText('Incorporated 9 June 2026');
  await expect(band).toContainText('Mansa-X Special Fund');
  await expect(band).not.toContainText(/partner|agent of|part of/i);
  await expect(band.locator('img, svg[role="img"]')).toHaveCount(0);
  await expect(band.locator(`a[href="${FUND}"]`)).toHaveCount(1);
  // No reveal: it sits in the first screen and must not pull the motion chunk into load.
  await expect(band.locator('[data-reveal]')).toHaveCount(0);
  // Directly under the hero, before section 01.
  const first = await page
    .locator('main > section')
    .evaluateAll((els) => els.slice(0, 2).map((e) => e.className));
  expect(first[1]).toContain('cred');
});

test('credentials band: on the three Grow service pages only, never on About', async ({ page }) => {
  for (const slug of ['wealth-planning', 'shariah-compliant-finance', 'real-estate']) {
    await page.goto(`/services/${slug}`);
    await expect(page.locator('section.cred'), slug).toHaveCount(1);
    // Directly after the service hero.
    const after = await page.locator('section.svh + section').getAttribute('class');
    expect(after, slug).toContain('cred');
  }
  for (const route of ['/services/trade-finance', '/services/financial-literacy', '/about']) {
    await page.goto(route);
    await expect(page.locator('section.cred'), route).toHaveCount(0);
  }
  await page.goto('/about#record');
  await expect(page.locator('section#record')).toHaveCount(1);
});

test('photographic band: between 03 and 04, full-bleed, sized, placeholder', async ({ page }) => {
  await page.goto('/');
  const band = page.locator('section.photo');
  await expect(band).toHaveCount(1);
  const order = await page
    .locator('main > section')
    .evaluateAll((els) => els.map((e) => e.className.split(' ')[0]));
  const i = order.indexOf('photo');
  expect(order[i - 1], 'after 03 How we work').toBe('hww');
  expect(order[i + 1], 'before 04 Values').toBe('vals');

  const statement = (await page.locator('#photo-statement').innerText()).trim();
  expect(statement.split(/\s+/).length).toBeLessThanOrEqual(14);

  // Full-bleed: as wide as the viewport.
  const vw = page.viewportSize()!.width;
  expect(Math.round((await band.boundingBox())!.width)).toBe(vw);

  // The visible placeholder has explicit width/height in the right ratio for the viewport.
  const ph = band.locator('svg[data-placeholder="true"]:visible');
  await expect(ph).toHaveCount(1);
  const w = Number(await ph.getAttribute('width'));
  const h = Number(await ph.getAttribute('height'));
  expect(w / h).toBeCloseTo(vw >= 768 ? 16 / 9 : 4 / 5, 2);
  await expect(band.locator('img')).toHaveCount(0); // nothing from public/pictures
});

test('Shariah page: the fund clause, without claiming an introduction SIB has not confirmed', async ({
  page,
}) => {
  await page.goto('/services/shariah-compliant-finance');
  const clause = page.locator('#fund');
  await expect(clause).toContainText('Mansa-X Shariah');
  await expect(clause.locator('[data-fund-introduced="false"]')).toHaveCount(1);
  await expect(clause).not.toContainText(
    'We are appointed to introduce clients to Mansa-X Shariah',
  );
  await expect(clause.locator('.risk-warning--compact')).toHaveCount(1);
  // The fund's board and Savantho's own reviewer stay separate.
  await expect(page.locator('.spr__reviewer')).toHaveCount(1);
});

test('navigation: the fund is linked under Grow, set apart from the services', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator(`.mega__products a[href="${FUND}"]`)).toHaveCount(1);
  await expect(page.locator(`.sheet__product a[href="${FUND}"]`)).toHaveCount(1);
  await page.goto('/services/wealth-planning');
  await expect(page.locator('.risk-warning--compact')).toHaveCount(1);
  await expect(page.locator(`.risk-warning a[href="${FUND}"]`)).toHaveCount(1);
});

test('llms.txt lists the fund after the services, labelled as a product', () => {
  const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
  expect(llms).toContain(
    `- [Mansa-X Special Fund](https://savantho.net${FUND}/) (Grow, the fund we introduce)`,
  );
});
