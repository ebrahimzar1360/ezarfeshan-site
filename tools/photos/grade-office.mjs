/**
 * The homepage hero's office scene (generated, part of the owner's image pack:
 * brand-source/photos/home-hero-generated.webp), toned down so it reads as a
 * photograph: the golden-hour glow and saturation pulled back, the shadows
 * lifted a little, and a fine grain over the too-smooth surfaces.
 *
 *   node tools/photos/grade-office.mjs
 */
import sharp from 'sharp'

const SRC = 'brand-source/photos/home-hero-generated.webp'
const OUT = 'public/site-images/home-hero.webp'

const { width, height } = await sharp(SRC).metadata()
const grain = await sharp({
  create: { width, height, channels: 3, background: { r: 128, g: 128, b: 128 }, noise: { type: 'gaussian', mean: 128, sigma: 26 } },
})
  .greyscale()
  .ensureAlpha(0.07)
  .png()
  .toBuffer()

await sharp(SRC)
  .recomb([
    [0.94, 0.06, 0.0],
    [0.02, 0.96, 0.02],
    [0.0, 0.06, 0.98],
  ])
  .modulate({ saturation: 0.74 })
  .linear(0.9, 12)
  .composite([{ input: grain, blend: 'overlay' }])
  .webp({ quality: 86 })
  .toFile(OUT)
console.log('ok', width, height)
