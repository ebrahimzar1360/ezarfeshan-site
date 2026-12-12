/**
 * The four /services panel pictures, one symbol per service, red for the
 * problem and gold for the way out, on the dark burgundy ground (1405/09).
 *
 *   dealership-diagnosis  a cracked red sphere opening on gold gears (owner's render)
 *   tama                  a car key on a cord that turns from red twine to gold wire (owner's render)
 *   systems-dashboard     the threads photograph, turned upright: the tangle on top, the lines below
 *   ai-workshop           red threads into a glass block with a gold brain, gold lines out (owner's render)
 *
 * The owner made three of them himself (brand-source/services/*-owner.webp,
 * 1024×1536); they are only re-encoded here. Earlier self-drawn thread
 * symbols were rejected. The threads picture is square (1600×1600).
 *
 *   node tools/photos/service-panels.mjs [diagnosis|tama|systems|ai]
 *
 * Bump the version when a picture changes (next/image caches by file name)
 * and update lib/content/photos.ts and the defaults in lib/cms/registry.ts.
 */
import sharp from 'sharp'

const VERSION = 1 // the threads picture
const W = 1600
const H = 1600
const CX = W / 2

// the plate: dark burgundy (forest-deep #2A0611) and a lit wall behind the subject
const DEEP = [19, 3, 8]
const BACK = [42, 6, 17]
const LIT = [96, 22, 42]

const clamp01 = (t) => Math.min(1, Math.max(0, t))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

/** the studio ground: a lit wall behind the subject and a pool of light on the floor */
function plate({ cy = 520, rx = 660, ry = 620, floorY = 900, floorRx = 520, strength = 1 }) {
  const px = new Float32Array(W * H * 3)
  for (let y = 0; y < H; y++) {
    const down = smooth(0.3, 1, y / H)
    for (let x = 0; x < W; x++) {
      const dx = (x - CX) / rx
      const dy = (y - cy) / ry
      const wall = Math.exp(-(dx * dx + dy * dy) * 1.7) * 0.85
      const fx = (x - CX) / floorRx
      const fy = (y - floorY) / 70
      const floor = Math.exp(-(fx * fx + fy * fy) * 1.3) * 0.5
      const k = Math.min(1, (wall + floor) * strength)
      const i = (y * W + x) * 3
      for (let c = 0; c < 3; c++) px[i + c] = lerp(lerp(BACK[c], DEEP[c], down), LIT[c], k)
    }
  }
  return px
}

/**
 * The threads photograph, upright: turned a quarter clockwise so the tangle
 * is on top and the gold lines run down. Its own ground is carried out to
 * the sides (each row's edge colour, softened), then the shared glow is laid
 * over it lightly so it matches the other three.
 */
async function threadsPlate(src) {
  const ph = H
  const pw = Math.round((941 / 1672) * ph)
  const { data } = await sharp(src).rotate(90).resize(pw, ph).raw().toBuffer({ resolveWithObject: true })
  const ox = Math.round(CX - pw / 2)
  const edge = (row, side) => {
    const acc = [0, 0, 0]
    const n = 30
    for (let k = 0; k < n; k++) {
      const x = side < 0 ? k : pw - 1 - k
      for (let c = 0; c < 3; c++) acc[c] += data[(row * pw + x) * 3 + c]
    }
    return acc.map((v) => v / n)
  }
  // each side's edge colour per row, smoothed down the column
  const sides = [-1, 1].map((side) => {
    const col = Array.from({ length: ph }, (_, y) => edge(y, side))
    return col.map((_, y) => {
      const acc = [0, 0, 0]
      let n = 0
      for (let k = Math.max(0, y - 40); k < Math.min(ph, y + 40); k++) {
        for (let c = 0; c < 3; c++) acc[c] += col[k][c]
        n++
      }
      return acc.map((v) => v / n)
    })
  })
  const px = new Float32Array(W * H * 3)
  const feather = 170
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3
      const lx = x - ox
      const fill = x < CX ? sides[0][y] : sides[1][y]
      let a = 0
      if (lx >= 0 && lx < pw) a = smooth(0, feather, lx) * smooth(0, feather, pw - 1 - lx) * smooth(0, 90, y)
      for (let c = 0; c < 3; c++) {
        const photo = lx >= 0 && lx < pw ? data[(y * pw + lx) * 3 + c] : fill[c]
        px[i + c] = lerp(fill[c], photo, a)
      }
    }
  }
  // the shared glow, lightly, so the strip sits with the other three
  const glow = plate({ cy: 560, strength: 0.55 })
  const flat = plate({ cy: 560, strength: 0 })
  for (let i = 0; i < px.length; i++) px[i] += Math.max(0, glow[i] - flat[i]) * 0.8
  return px
}

/** the same finish on all four: the lower part sinks into the dark, a vignette, fine grain */
function finish(px, seed) {
  // mulberry32: deterministic grain
  let st = seed >>> 0
  const rnd = () => {
    st = (st + 0x6d2b79f5) >>> 0
    let t = st
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const out = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) {
    const sink = smooth(0.6, 1, y / H) * 0.82
    for (let x = 0; x < W; x++) {
      const dx = (x - CX) / (W * 0.62)
      const dy = (y - H * 0.45) / (H * 0.7)
      const vig = 1 - 0.42 * smooth(0.55, 1.15, Math.hypot(dx, dy))
      const n = (rnd() - 0.5) * 5
      const i = (y * W + x) * 3
      for (let c = 0; c < 3; c++) {
        const v = lerp(px[i + c], DEEP[c] * 0.75, sink) * vig + n
        out[i + c] = Math.max(0, Math.min(255, Math.round(v)))
      }
    }
  }
  return out
}

async function save(name, px, seed) {
  const file = `public/site-images/service-${name}-v${VERSION}.webp`
  await sharp(finish(px, seed), { raw: { width: W, height: H, channels: 3 } })
    .webp({ quality: 88, effort: 6, smartSubsample: true })
    .toFile(file)
  console.log(file)
}



/** an owner's render, re-encoded at its own size */
async function owner(name, version) {
  const file = `public/site-images/service-${name}-v${version}.webp`
  await sharp(`brand-source/services/${name}-owner.webp`)
    .webp({ quality: 90, effort: 6, smartSubsample: true })
    .toFile(file)
  console.log(file)
}

const only = process.argv[2]

if (!only || only === 'diagnosis') await owner('diagnosis', 2)
if (!only || only === 'tama') await owner('tama', 2)
if (!only || only === 'systems') await save('systems', await threadsPlate('brand-source/about/turn-threads.webp'), 37)
if (!only || only === 'ai') await owner('ai', 2)
