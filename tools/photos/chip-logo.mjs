/**
 * The homepage services picture: the owner's chip photograph
 * (brand-source/services/chip.webp, generated to his prompt with a blank lid)
 * with the real logo engraved into the gold lid — a dark-bronze multiply for
 * the cut, a light edge just below it for the lip (owner's choice, 1405/09).
 *
 *   node tools/photos/chip-logo.mjs
 *
 * The lid's centre (787, 447) is in the source's own pixels (1586×992); the
 * routes and pads the page draws over are measured in the same space
 * (components/site/home/ServicesMap.tsx). Bump the file's version when it
 * changes; the component names it.
 */
import sharp from 'sharp'

const SRC = 'brand-source/services/chip.webp'
// versioned: next/image caches by file name
const OUT = 'public/site-images/services-chip-v2.webp'
const LOGO_W = 330

const logo = await sharp('public/brand/ez-monogram-light.webp').resize(LOGO_W).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { data, info } = logo
const cut = Buffer.from(data)
const lip = Buffer.from(data)
for (let i = 0; i < data.length; i += 4) {
  cut[i] = 92
  cut[i + 1] = 58
  cut[i + 2] = 20
  cut[i + 3] = Math.round(data[i + 3] * 0.9)
  lip[i] = 255
  lip[i + 1] = 238
  lip[i + 2] = 195
  lip[i + 3] = Math.round(data[i + 3] * 0.6)
}
const raw = { raw: info }
const left = Math.round(787 - info.width / 2)
const top = Math.round(447 - info.height / 2)
await sharp(SRC)
  .composite([
    { input: await sharp(lip, raw).png().toBuffer(), left, top: top + 2 },
    { input: await sharp(cut, raw).png().toBuffer(), left, top, blend: 'multiply' },
  ])
  .webp({ quality: 88, effort: 6 })
  .toFile(OUT)
console.log('ok')
