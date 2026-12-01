/**
 * Builds the logo files from the owner's burgundy/champagne ribbon mark
 * (brand-source/logo-main-v5.webp, 1405/09; the full sheet is
 * brand-source/logo-sheet-v5.webp).
 *
 *   node tools/logo/cut-v5.mjs
 *
 * The mark was drawn on a dark burgundy ground and its ribbons' shading is
 * the same dark burgundy, so it cannot be keyed cleanly onto the light paper.
 * Two forms, as the sheet itself shows (the «آیکون برند» tile):
 *   ez-monogram.webp        the mark on its own ground, in a rounded tile —
 *                           header on light paper; also the favicons/app icons
 *   ez-monogram-light.webp  the mark keyed off the ground — only for dark
 *                           grounds (footer, the CTA band), where the shading
 *                           that goes transparent falls on a similar colour
 */
import sharp from 'sharp'

const SRC = 'brand-source/logo-main-v5.webp'
const OUT = 'public/brand'
const MARK = { left: 392, top: 160, width: 740, height: 442 }
const BG = [38, 1, 12]

// --- tile: a square around the mark --------------------------------------------
// The mark's soft floor-glow runs to y≈636 and the wordmark starts at 645, so
// the crop stops at 636. The rows added below fade the last row into the
// ground colour instead of copying it, which would smear the glow into streaks.
const SQ = { left: 341, top: 134, width: 820, height: 502 }
const S = SQ.width
const below = Math.ceil((S - SQ.height) / 2)
const above = S - SQ.height - below
const top = await sharp(SRC).extract(SQ).extend({ top: above, extendWith: 'copy' }).raw().toBuffer()
const sq = Buffer.alloc(S * S * 3)
top.copy(sq)
const last = (above + SQ.height - 1) * S * 3
for (let y = above + SQ.height; y < S; y++) {
  const t = Math.min(1, (y - (above + SQ.height)) / 60)
  for (let x = 0; x < S; x++) {
    for (let c = 0; c < 3; c++) sq[(y * S + x) * 3 + c] = Math.round(top[last + x * 3 + c] * (1 - t) + BG[c] * t)
  }
}
const square = await sharp(sq, { raw: { width: S, height: S, channels: 3 } }).png().toBuffer()
async function tile(size, radiusRatio, file) {
  const r = Math.round(size * radiusRatio)
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#fff"/></svg>`)
  const img = sharp(square).resize(size, size, { kernel: 'lanczos3' }).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }])
  await (file.endsWith('.png') ? img.png() : img.webp({ quality: 92, alphaQuality: 100 })).toFile(`${OUT}/${file}`)
}
await tile(256, 0.22, 'ez-monogram.webp')
await tile(256, 0.22, 'ez-tile.webp')
await tile(64, 0.22, 'favicon-64.png')
await tile(32, 0.22, 'favicon-32.png')
await tile(180, 0, 'apple-touch-icon.png')
// maskable: the platform crops to a circle/squircle, so the mark needs the
// 80% safe zone — pad the square further with the same ground
const wide = await sharp(square).extend({ top: 110, bottom: 110, left: 110, right: 110, extendWith: 'copy' }).png().toBuffer()
await sharp(wide).resize(512, 512).png().toFile(`${OUT}/icon-maskable.png`)

// --- keyed mark for dark grounds --------------------------------------------
const { data, info } = await sharp(SRC).extract(MARK).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const LO = 62
const HI = 128
for (let i = 0; i < data.length; i += 4) {
  const m = Math.max(data[i], data[i + 1], data[i + 2])
  const a = Math.min(1, Math.max(0, (m - LO) / (HI - LO)))
  for (let c = 0; c < 3; c++) {
    data[i + c] = a > 0 ? Math.round(Math.min(255, Math.max(0, (data[i + c] - BG[c] * (1 - a)) / a))) : 0
  }
  data[i + 3] = Math.round(a * 255)
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .trim({ threshold: 1 })
  .resize({ width: 640, kernel: 'lanczos3' })
  .webp({ quality: 92, alphaQuality: 100 })
  .toFile(`${OUT}/ez-monogram-light.webp`)
const md = await sharp(`${OUT}/ez-monogram-light.webp`).metadata()
console.log(`ez-monogram.webp 256×256 tile, ez-monogram-light.webp ${md.width}×${md.height}, favicons`)
