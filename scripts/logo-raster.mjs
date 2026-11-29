#!/usr/bin/env node
/**
 * Raster logo for dark surfaces (footer, About letterhead) from the client's supplied PNG.
 * The source has a baked navy background and no alpha, so it is only ever used on ink
 * (docs/BRAND-ASSETS.md). Writes small WebP files at 1x and 2x into public/brand/.
 *
 *   npm run logo:raster
 *
 * The source lives in docs/brand-reference/ (git-ignored). Replace this pipeline with the
 * vector lockup (logo-full.svg) when the designer delivers it.
 */
import sharp from 'sharp';
import { stat } from 'node:fs/promises';

const SRC = 'docs/brand-reference/savantho_primary_horizontal_logo_2x.png';
const OUT = 'public/brand';
const widths = [400, 800];

for (const w of widths) {
  const file = `${OUT}/logo-full-ink-${w}.webp`;
  await sharp(SRC).resize({ width: w }).webp({ quality: 82, effort: 6 }).toFile(file);
  const { size } = await stat(file);
  const meta = await sharp(file).metadata();
  console.log(`${file}  ${meta.width}×${meta.height}  ${(size / 1024).toFixed(1)} KB`);
}
