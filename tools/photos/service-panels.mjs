/**
 * The four /services panel pictures, one symbol per service, all in the
 * language of the owner's threads photograph (brand-source/about/turn-threads):
 * red twisted twine for the problem, polished gold wire for the way out, on
 * the same dark burgundy ground (1405/09). The owner asked for a symbol of
 * each service "like the threads", and for no picture the homepage shows.
 *
 *   dealership-diagnosis  a knot in a red cord, ringed in gold; past the knot the cord runs on as wire
 *   tama                  one cord through five rings, the stages; each ring turns it a little more gold
 *   systems-dashboard     the threads photograph itself, turned upright: the tangle on top, the lines below
 *   ai-workshop           a neuron: red threads gather into a ball of gold wire, one wire leaves it
 *
 * The three made here are drawn by tools/photos/thread-render.mjs.
 *
 *   node tools/photos/service-panels.mjs [diagnosis|tama|systems|ai]
 *   SS=2 node tools/photos/service-panels.mjs ai     (a quicker, rougher draft)
 *
 * Every picture is square (1600×1600) and composed for a panel that is
 * sometimes a narrow strip and sometimes nearly square: the symbol stands in
 * the middle 40% of the width, its heart between 15% and 45% of the height
 * (what a closed phone panel shows), and the lower part sinks into the dark —
 * the panel's text sits there. Ground, vignette and grain are the same for
 * all four, so the closed strips read as one series. Deterministic: same
 * inputs, same bytes.
 *
 * Bump VERSION when a picture changes (next/image caches by file name) and
 * update the defaults in lib/cms/registry.ts (services.items).
 */
import sharp from 'sharp'
import { liftCrossings, mulberry32, render, rotateXY, spline, vec } from './thread-render.mjs'

const VERSION = 1
const W = 1600
const H = 1600
const CX = W / 2

// the plate: dark burgundy (forest-deep #2A0611) and a lit wall behind the subject
const DEEP = [19, 3, 8]
const BACK = [42, 6, 17]
const LIT = [96, 22, 42]
const TAU = Math.PI * 2
const SS = Number(process.env.SS || 3)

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
  const rnd = mulberry32(seed)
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


/**
 * The ground the threads photograph stands on, without the threads: its own
 * empty ground (the bands above and below the threads, averaged), turned
 * upright like the photograph, with the same shared glow as threadsPlate.
 */
async function threadGround() {
  const { data, info } = await sharp('brand-source/about/turn-threads.webp').raw().toBuffer({ resolveWithObject: true })
  const rows = [16, 32, 48, 64, 80, 870, 890, 910, 925]
  const col = Array.from({ length: info.width }, (_, x) => {
    const acc = [0, 0, 0]
    for (const y of rows) for (let c = 0; c < 3; c++) acc[c] += data[(y * info.width + x) * 3 + c]
    return acc.map((v) => v / rows.length)
  })
  const prof = col.map((_, x) => {
    const acc = [0, 0, 0]
    let n = 0
    for (let k = Math.max(0, x - 60); k < Math.min(col.length, x + 60); k++) {
      for (let c = 0; c < 3; c++) acc[c] += col[k][c]
      n++
    }
    return acc.map((v) => v / n)
  })
  const px = new Float32Array(W * H * 3)
  for (let y = 0; y < H; y++) {
    const row = prof[Math.round((y / (H - 1)) * (info.width - 1))]
    for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) px[(y * W + x) * 3 + c] = row[c]
  }
  const glow = plate({ cy: 560, strength: 0.55 })
  const flat = plate({ cy: 560, strength: 0 })
  for (let i = 0; i < px.length; i++) px[i] += Math.max(0, glow[i] - flat[i]) * 0.8
  return px
}

/** a knot in a red cord, ringed in gold; past the knot the cord runs on as wire */
function knot() {
  const R = 14
  const u = 182
  const cy = 260
  // an overhand knot drawn flat: down, round a loop, over itself, through the loop and on down
  const ctrl = [
    [-0.1, 4.6], [-0.1, 2.2], [-0.08, 1.15], [-0.02, 0.62], [0.35, 0.42], [0.82, 0.05], [0.78, -0.5], [0.2, -0.85],
    [-0.5, -0.65], [-0.88, -0.05], [-0.62, 0.55], [-0.2, 0.78], [0.25, 0.8], [0.55, 0.55], [0.45, -0.1], [0.35, -0.7],
    [0.3, -1.4], [0.1, -2.6], [0, -6.4],
  ].map(([x, y]) => [x * u, cy + y * u, 0])
  const lifted = liftCrossings(spline(ctrl, 2), { sep: 2.6 * R, sigma: 3 * R })
  // the loop leans toward the light: z from x alone, the same for both strands of a crossing
  const points = lifted.points.map(([x, y, z]) => [x, y, z + 0.3 * x])
  const last = Math.max(...lifted.events.map((e) => e.s))
  const gold = (s) => smooth(last + 120, last + 640, s)
  const ring = []
  for (let i = 0; i <= 960; i++) {
    const a = (i / 960) * TAU
    const p = rotateXY([250 * Math.cos(a), 250 * Math.sin(a), 0], -0.36, 0.2)
    ring.push([p[0], p[1] + cy, p[2]])
  }
  return [
    { points, radius: (s) => lerp(R, 9.5, gold(s)), gold, fuzz: 1 },
    { points: ring, radius: 6.5, gold: 1 },
  ]
}

/** one cord through five rings, the stages; each ring turns it a little more gold */
function stages() {
  const ys = [565, 400, 235, 70, -95]
  const sway = (y) => 24 * Math.sin(y / 230 + 0.4)
  const ctrl = []
  for (let y = 960; y >= -960; y -= 60) ctrl.push([sway(y), y, 0])
  const goldAt = (y) => ys.reduce((g, yk) => g + 0.2 * smooth(yk + 12, yk - 40, y), 0)
  const cord = {
    points: spline(ctrl, 2),
    radius: (s, L, p) => lerp(13, 8.5, goldAt(p[1])),
    gold: (s, L, p) => goldAt(p[1]),
    fuzz: 1,
  }
  const rings = ys.map((yk) => {
    const pts = []
    for (let i = 0; i <= 360; i++) {
      const a = (i / 360) * TAU
      const p = rotateXY([118 * Math.cos(a), 0, 118 * Math.sin(a)], 0.36, 0)
      pts.push([p[0] + sway(yk), p[1] + yk, p[2]])
    }
    return { points: pts, radius: 7.2, gold: 1 }
  })
  return [cord, ...rings]
}

/** a neuron: red threads gather into a ball of gold wire, and one wire leaves it */
function neuron() {
  const rnd = mulberry32(5)
  const C = [0, 250, 0]
  const RB = 84
  const cords = []

  // the ball: one wire wound round and round, its plane wandering a little each turn
  const ball = []
  const turns = 17
  const per = 270
  let e1 = null
  for (let i = 0; i <= turns * per; i++) {
    const th = (i / per) * TAU
    const tilt = 1.15 + 0.55 * Math.sin(i * 0.00083 + 0.4) + 0.25 * Math.sin(i * 0.0019 + 2.1)
    const turn = i * 0.00105 + 0.9 * Math.sin(i * 0.0013 + 0.7)
    const n = [Math.sin(tilt) * Math.cos(turn), Math.cos(tilt), Math.sin(tilt) * Math.sin(turn)]
    e1 = e1 ? vec.sub(e1, vec.mul(n, vec.dot(e1, n))) : vec.cross(n, [0, 0, 1])
    e1 = vec.norm(e1)
    const e2 = vec.cross(n, e1)
    const r = RB * (0.94 + 0.05 * Math.sin(i * 0.0023 + 1.3) + 0.025 * Math.sin(i * 0.011))
    ball.push(vec.add(C, vec.mul(vec.add(vec.mul(e1, Math.cos(th)), vec.mul(e2, Math.sin(th))), r)))
  }
  cords.push({ points: ball, radius: 3.3, gold: 1 })

  // the dendrites: from the ball's crown outward, forking twice on the way;
  // gold where they leave the ball, red twine further out
  const grow = (start, dir, len, radius, depth, root) => {
    const side = vec.norm([-dir[1], dir[0], 0])
    const bend = (rnd() - 0.5) * 0.6
    const zd = (rnd() - 0.5) * 60
    const ctrl = []
    for (let k = 0; k <= 4; k++) {
      const f = k / 4
      const p = vec.add(vec.add(start, vec.mul(dir, len * f)), vec.mul(side, Math.sin(f * Math.PI) * len * bend * 0.35))
      ctrl.push([p[0], p[1], p[2] + zd * f])
    }
    // a cord that forks stops where its branches begin, so no stub shows past the fork
    const full = spline(ctrl, 2)
    const points = depth === 0 ? full : full.slice(0, Math.floor(full.length * 0.95))
    cords.push({
      points,
      radius: (s2, L) => lerp(radius, radius * 0.78, s2 / L),
      gold: root ? (s2) => 1 - smooth(70, 230, s2) : 0,
      fuzz: 1,
    })
    if (depth === 0) return
    const n = points.length
    const end = points[n - 1]
    const head = vec.norm(vec.sub(points[n - 1], points[Math.floor(n * 0.8)]))
    for (const sgn of [-1, 1]) {
      const a = sgn * (0.32 + rnd() * 0.2)
      const d = vec.norm([head[0] * Math.cos(a) - head[1] * Math.sin(a), head[0] * Math.sin(a) + head[1] * Math.cos(a), head[2] + (rnd() - 0.5) * 0.3])
      grow(end, d, len * (0.78 + rnd() * 0.12), radius * 0.68, depth - 1, false)
    }
  }
  const trunks = [-1.3, -0.88, -0.44, 0.02, 0.46, 0.9, 1.32]
  trunks.forEach((th, k) => {
    const a = th + (rnd() - 0.5) * 0.14
    const dir = vec.norm([Math.sin(a), Math.cos(a), (rnd() - 0.5) * 0.6])
    const start = vec.add(C, vec.mul(dir, 6))
    grow(start, dir, 250 + rnd() * 50 - Math.abs(th) * 25, 7.6, k % 3 === 1 ? 1 : 2, true)
  })

  // the axon: one gold wire out of the ball's foot, down into the dark
  const foot = [0, C[1] - 6, 0]
  const axon = spline([foot, [0, C[1] - RB - 30, 6], [14, 40, 8], [-10, -200, 0], [6, -500, 0], [0, -960, 0]], 2)
  cords.push({ points: axon, radius: 6.5, gold: 1 })
  return cords
}

async function drawn(name, cords, seed) {
  const t = Date.now()
  const px = render({ W, H, ss: SS, cords, ground: await threadGround(), seed })
  await save(name, px, seed)
  console.log(`  ${((Date.now() - t) / 1000).toFixed(1)} s`)
}

const only = process.argv[2]

if (!only || only === 'diagnosis') await drawn('diagnosis', knot(), 11)
if (!only || only === 'tama') await drawn('tama', stages(), 23)
if (!only || only === 'systems') await save('systems', await threadsPlate('brand-source/about/turn-threads.webp'), 37)
if (!only || only === 'ai') await drawn('ai', neuron(), 41)
