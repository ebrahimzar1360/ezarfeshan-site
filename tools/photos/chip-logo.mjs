/**
 * The homepage services picture: the owner's chip photograph
 * (brand-source/services/chip.webp, generated to his prompt with a blank lid)
 * with the real logo printed on the lid and a soft shadow under it.
 *
 *   node tools/photos/chip-logo.mjs
 *
 * The lid's centre (787, 447) is in the source's own pixels (1586×992); the
 * routes and pads the page draws over are measured in the same space
 * (components/site/home/ServicesMap.tsx).
 */
import sharp from 'sharp'

const SRC = 'brand-source/services/chip.webp'
const OUT = 'public/site-images/services-chip.webp'
const LOGO_W = 330

const logo = await sharp('public/brand/ez-monogram-light.webp').resize(LOGO_W).png().toBuffer()
const { height } = await sharp(logo).metadata()
const left = Math.round(787 - LOGO_W / 2)
const top = Math.round(447 - height / 2)
const shadow = await sharp(logo).ensureAlpha().linear([0, 0, 0, 0.5], [0, 0, 0, 0]).blur(5).png().toBuffer()
await sharp(SRC)
  .composite([
    { input: shadow, left: left + 3, top: top + 6 },
    { input: logo, left, top },
  ])
  .webp({ quality: 88, effort: 6 })
  .toFile(OUT)
const m = await sharp(OUT).metadata()
console.log(OUT, m.width, m.height)
