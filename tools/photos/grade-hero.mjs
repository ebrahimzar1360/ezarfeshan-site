/**
 * The homepage hero portrait: the owner at his own desk
 * (brand-source/photos/IMG_0242.jpeg), graded to sit on the burgundy ground.
 *
 * The original is washed in blue-violet LED light. Only those hues are moved:
 * blue/violet pixels turn toward a warm, muted grey-brown (the wood and wall
 * of the room), weighted by how blue they are, so skin, wood and the desk keep
 * their own colour. A slight overall desaturation finishes it.
 *
 *   node tools/photos/grade-hero.mjs
 */
import sharp from 'sharp'

const SRC = 'brand-source/photos/IMG_0242.jpeg'
const OUT = 'public/site-images/home-hero-portrait.webp'

const toHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
  let h = 0, s = 0
  const l = (mx + mn) / 2
  if (d) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
    h *= 60
  }
  return [h, s, l]
}
const toRgb = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255))
}

const { data, info } = await sharp(SRC).rotate().resize({ width: 1100 }).raw().toBuffer({ resolveWithObject: true })
for (let i = 0; i < data.length; i += 3) {
  const [h, s, l] = toHsl(data[i], data[i + 1], data[i + 2])
  // weight 1 across blue→violet→magenta (205–340°), fading out at the edges
  const w = h < 185 ? 0 : h < 205 ? (h - 185) / 20 : h > 340 ? Math.max(0, (360 - h) / 20) : 1
  const tw = w * Math.min(1, s * 2.2)
  const nh = h + (28 + 360 - h) * tw // toward 28° (warm)
  const ns = s * (1 - 0.75 * tw) * 0.85
  const nl = l * (1 - 0.1 * tw)
  const [r, g, b] = toRgb(((nh % 360) + 360) % 360, ns, nl)
  data[i] = r; data[i + 1] = g; data[i + 2] = b
}
await sharp(data, { raw: info }).linear(1.04, -4).webp({ quality: 84 }).toFile(OUT)
const m = await sharp(OUT).metadata()
console.log(m.width, m.height)
