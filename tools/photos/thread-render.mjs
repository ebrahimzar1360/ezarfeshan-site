/**
 * Cords, drawn — the small software renderer behind the /services panel
 * symbols (tools/photos/service-panels.mjs). Two materials, after the
 * owner's threads photograph (brand-source/about/turn-threads): red twisted
 * twine and polished gold wire; a cord can turn from one into the other
 * along its length, as the threads in the photograph do.
 *
 * Tubes are rasterised as swept spheres into a supersampled z-buffer, then
 * shaded once per pixel: soft shadows from the key light (a shadow map),
 * contact occlusion, the twine's two plies and its fuzz, the wire's studio
 * reflections, a little bloom on the gold. The result is laid over the
 * ground the caller passes in.
 *
 * World units are output pixels at the focal plane: x right, y up, z toward
 * the camera, origin in the middle of the picture. Deterministic: every
 * random draw is seeded.
 */

const TAU = Math.PI * 2
const FOCAL = 4200 // a long lens: little perspective

const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t)
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
const band = (x, c, hw, soft) => 1 - smooth(hw, hw + soft, Math.abs(x - c))

export function mulberry32(seed) {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------- vectors

const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const vmul = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const vlen = (a) => Math.hypot(a[0], a[1], a[2])
const vnorm = (a) => {
  const l = vlen(a) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
export const vec = { sub: vsub, add: vadd, mul: vmul, dot: vdot, cross: vcross, len: vlen, norm: vnorm }

/** rotates p about the x axis, then about the y axis (radians) */
export function rotateXY(p, ax, ay) {
  const [x, y, z] = p
  const y1 = y * Math.cos(ax) - z * Math.sin(ax)
  const z1 = y * Math.sin(ax) + z * Math.cos(ax)
  return [x * Math.cos(ay) + z1 * Math.sin(ay), y1, -x * Math.sin(ay) + z1 * Math.cos(ay)]
}

// ----------------------------------------------------------------- curves

function catmull(p0, p1, p2, p3, u) {
  const knot = (a, b) => Math.max(1e-4, Math.sqrt(vlen(vsub(b, a))))
  const t0 = 0
  const t1 = t0 + knot(p0, p1)
  const t2 = t1 + knot(p1, p2)
  const t3 = t2 + knot(p2, p3)
  const t = t1 + (t2 - t1) * u
  const mix = (a, b, ta, tb) => vadd(vmul(a, (tb - t) / (tb - ta)), vmul(b, (t - ta) / (tb - ta)))
  const a1 = mix(p0, p1, t0, t1)
  const a2 = mix(p1, p2, t1, t2)
  const a3 = mix(p2, p3, t2, t3)
  return mix(mix(a1, a2, t0, t2), mix(a2, a3, t1, t3), t1, t2)
}

/** the same polyline with a point every `step` px of its length */
export function resample(pts, step) {
  const out = [pts[0]]
  let carry = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    const seg = vlen(vsub(b, a))
    if (seg < 1e-9) continue
    let pos = step - carry
    while (pos <= seg) {
      out.push(vadd(a, vmul(vsub(b, a), pos / seg)))
      pos += step
    }
    carry = seg - (pos - step)
  }
  const last = pts[pts.length - 1]
  if (vlen(vsub(last, out[out.length - 1])) > step * 0.3) out.push(last)
  return out
}

/** a smooth curve through control points (centripetal Catmull–Rom), a point every `step` px */
export function spline(ctrl, step = 2) {
  const P = ctrl.map((p) => [p[0], p[1], p[2] ?? 0])
  const n = P.length
  const get = (i) => (i < 0 ? vsub(vmul(P[0], 2), P[1]) : i >= n ? vsub(vmul(P[n - 1], 2), P[n - 2]) : P[i])
  const dense = []
  for (let i = 0; i < n - 1; i++) {
    const k = Math.max(4, Math.ceil(vlen(vsub(P[i + 1], P[i])) / (step * 0.5)))
    for (let j = 0; j < k; j++) dense.push(catmull(get(i - 1), get(i), get(i + 1), get(i + 2), j / k))
  }
  dense.push(P[n - 1])
  return resample(dense, step)
}

export function arclength(pts) {
  const s = new Float64Array(pts.length)
  for (let i = 1; i < pts.length; i++) s[i] = s[i - 1] + vlen(vsub(pts[i], pts[i - 1]))
  return s
}

function segHit(p, p2, q, q2) {
  const rx = p2[0] - p[0]
  const ry = p2[1] - p[1]
  const sx = q2[0] - q[0]
  const sy = q2[1] - q[1]
  const d = rx * sy - ry * sx
  if (Math.abs(d) < 1e-9) return null
  const qx = q[0] - p[0]
  const qy = q[1] - p[1]
  const t = (qx * sy - qy * sx) / d
  const u = (qx * ry - qy * rx) / d
  return t >= 0 && t < 1 && u >= 0 && u < 1 ? { t, u } : null
}

/**
 * Over and under: finds where a curve crosses itself in the picture and
 * lifts one strand and sinks the other at every crossing, alternating along
 * the curve — so a knot drawn flat comes out as a real knot.
 */
export function liftCrossings(pts, { sep, sigma }) {
  const n = pts.length
  const s = arclength(pts)
  const cell = 24
  const grid = new Map()
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[i + 1]
    for (let gx = Math.floor(Math.min(x0, x1) / cell); gx <= Math.floor(Math.max(x0, x1) / cell); gx++) {
      for (let gy = Math.floor(Math.min(y0, y1) / cell); gy <= Math.floor(Math.max(y0, y1) / cell); gy++) {
        const key = gx * 100003 + gy
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(i)
      }
    }
  }
  const found = new Map()
  for (const list of grid.values()) {
    for (let a = 0; a < list.length; a++) {
      for (let b = a + 1; b < list.length; b++) {
        const i = Math.min(list[a], list[b])
        const j = Math.max(list[a], list[b])
        if (j - i < 3 || found.has(i * n + j)) continue
        const hit = segHit(pts[i], pts[i + 1], pts[j], pts[j + 1])
        if (hit) found.set(i * n + j, { si: s[i] + hit.t * (s[i + 1] - s[i]), sj: s[j] + hit.u * (s[j + 1] - s[j]) })
      }
    }
  }
  const crossings = [...found.values()]
  const events = []
  crossings.forEach((c, id) => {
    events.push({ s: c.si, id, first: true })
    events.push({ s: c.sj, id, first: false })
  })
  events.sort((a, b) => a.s - b.s)
  let over = true
  for (const e of events) {
    const c = crossings[e.id]
    if (c.firstOver === undefined) c.firstOver = e.first ? over : !over
    e.over = e.first ? c.firstOver : !c.firstOver
    if (e.over !== over) console.warn(`  crossing at s=${e.s.toFixed(0)} breaks the alternation`)
    over = !e.over
  }
  const h = sep / 2
  const points = pts.map((p, i) => {
    let dz = 0
    for (const e of events) {
      const d = (s[i] - e.s) / sigma
      if (d > -4 && d < 4) dz += (e.over ? h : -h) * Math.exp(-d * d)
    }
    return [p[0], p[1], p[2] + dz]
  })
  return { points, events, s }
}

// ---------------------------------------------------------------- noise

function hash2(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function noise2(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(xi, yi)
  const b = hash2(xi + 1, yi)
  const c = hash2(xi, yi + 1)
  const d = hash2(xi + 1, yi + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

// a fixed Poisson-ish disk (golden-angle spiral), unit radius
const disk = (n) =>
  Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.5) / n)
    const a = i * 2.399963229728653
    return [r * Math.cos(a), r * Math.sin(a)]
  })
const DISK12 = disk(12)
const DISK20 = disk(20)

// ------------------------------------------------------------- the render

const toLin = (v) => {
  const c = v / 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}
const toSrgb = (l) => {
  const c = l <= 0 ? 0 : l >= 1 ? 1 : l
  return 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)
}
// a soft shoulder above 0.7, so the gold's highlights roll off to champagne
const shoulder = (x) => (x < 0.7 ? x : 0.7 + 0.3 * (1 - Math.exp(-(x - 0.7) / 0.3)))

function gaussBlur(buf, w, h, sigma) {
  const r = Math.ceil(sigma * 3)
  const k = new Float32Array(2 * r + 1)
  let sum = 0
  for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma))
  for (let i = 0; i < k.length; i++) k[i] /= sum
  const tmp = new Float32Array(buf.length)
  const out = new Float32Array(buf.length)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let a0 = 0
      let a1 = 0
      let a2 = 0
      for (let i = -r; i <= r; i++) {
        const xx = x + i < 0 ? 0 : x + i >= w ? w - 1 : x + i
        const j = (y * w + xx) * 3
        a0 += buf[j] * k[i + r]
        a1 += buf[j + 1] * k[i + r]
        a2 += buf[j + 2] * k[i + r]
      }
      const o = (y * w + x) * 3
      tmp[o] = a0
      tmp[o + 1] = a1
      tmp[o + 2] = a2
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let a0 = 0
      let a1 = 0
      let a2 = 0
      for (let i = -r; i <= r; i++) {
        const yy = y + i < 0 ? 0 : y + i >= h ? h - 1 : y + i
        const j = (yy * w + x) * 3
        a0 += tmp[j] * k[i + r]
        a1 += tmp[j + 1] * k[i + r]
        a2 += tmp[j + 2] * k[i + r]
      }
      const o = (y * w + x) * 3
      out[o] = a0
      out[o + 1] = a1
      out[o + 2] = a2
    }
  }
  return out
}

/**
 * cords:  [{ points: [[x, y, z]…] (a point every ~2 px),
 *            radius: number | (s, length, point) => number,
 *            gold:   number | (s, length, point) => 0…1   (0 = twine, 1 = wire),
 *            fuzz:   density of the twine's loose fibres (default 1) }]
 * ground: Float32Array W×H×3, sRGB 0–255 — the picture behind the cords
 * returns Float32Array W×H×3, sRGB 0–255
 */
export function render({ W = 1600, H = 1600, ss = 3, cords, ground, seed = 1 }) {
  const W2 = W * ss
  const H2 = H * ss

  // ---- vertices, flattened
  let nv = 0
  for (const c of cords) nv += c.points.length
  const PX = new Float64Array(nv)
  const PY = new Float64Array(nv)
  const PZ = new Float64Array(nv)
  const TX = new Float64Array(nv)
  const TY = new Float64Array(nv)
  const TZ = new Float64Array(nv)
  const FX = new Float64Array(nv)
  const FY = new Float64Array(nv)
  const FZ = new Float64Array(nv)
  const S = new Float64Array(nv)
  const RAD = new Float64Array(nv)
  const GOLD = new Float64Array(nv)
  const SX = new Float64Array(nv)
  const SY = new Float64Array(nv)
  const RS = new Float64Array(nv)
  const SC = new Float64Array(nv)
  const SEG = new Uint8Array(nv) // 1 where a segment starts here (not a cord's last point)
  const CAP = new Uint8Array(nv) // 1: cord's first point, 2: start of the cord's last segment
  const CORD = new Int32Array(nv)
  const FUZZ = []

  let o = 0
  cords.forEach((cord, ci) => {
    const pts = cord.points
    const n = pts.length
    const s = arclength(pts)
    const L = s[n - 1]
    FUZZ.push(cord.fuzz ?? 1)
    // tangents
    const T = pts.map((_, i) => vnorm(vsub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])))
    // a rotation-minimising frame (double reflection), so the plies twist evenly
    let r = vcross(T[0], [0, 0, 1])
    if (vlen(r) < 1e-3) r = vcross(T[0], [1, 0, 0])
    r = vnorm(r)
    const Fr = [r]
    for (let i = 0; i < n - 1; i++) {
      const v1 = vsub(pts[i + 1], pts[i])
      const c1 = vdot(v1, v1)
      if (c1 < 1e-12) {
        Fr.push(Fr[i])
        continue
      }
      const rL = vsub(Fr[i], vmul(v1, (2 / c1) * vdot(v1, Fr[i])))
      const tL = vsub(T[i], vmul(v1, (2 / c1) * vdot(v1, T[i])))
      const v2 = vsub(T[i + 1], tL)
      const c2 = vdot(v2, v2)
      Fr.push(vnorm(c2 < 1e-12 ? rL : vsub(rL, vmul(v2, (2 / c2) * vdot(v2, rL)))))
    }
    for (let i = 0; i < n; i++) {
      const k = o + i
      const p = pts[i]
      PX[k] = p[0]
      PY[k] = p[1]
      PZ[k] = p[2]
      TX[k] = T[i][0]
      TY[k] = T[i][1]
      TZ[k] = T[i][2]
      FX[k] = Fr[i][0]
      FY[k] = Fr[i][1]
      FZ[k] = Fr[i][2]
      S[k] = s[i]
      RAD[k] = typeof cord.radius === 'function' ? cord.radius(s[i], L, p) : cord.radius
      GOLD[k] = clamp01(typeof cord.gold === 'function' ? cord.gold(s[i], L, p) : cord.gold ?? 0)
      const sc = FOCAL / (FOCAL - p[2])
      SC[k] = sc * ss
      SX[k] = W2 / 2 + p[0] * sc * ss
      SY[k] = H2 / 2 - p[1] * sc * ss
      RS[k] = RAD[k] * sc * ss
      SEG[k] = i < n - 1 ? 1 : 0
      CAP[k] = i === 0 ? 1 : i === n - 2 ? 2 : 0
      CORD[k] = ci
    }
    o += n
  })

  // ---- pass 1: the z-buffer (swept spheres: the front-most capsule wins)
  const zbuf = new Float32Array(W2 * H2).fill(-1e9)
  const gV = new Int32Array(W2 * H2).fill(-1)
  const gT = new Float32Array(W2 * H2)
  for (let v = 0; v < nv; v++) {
    if (!SEG[v]) continue
    const x0 = SX[v]
    const y0 = SY[v]
    const dx = SX[v + 1] - x0
    const dy = SY[v + 1] - y0
    const len2 = dx * dx + dy * dy
    const r0 = RS[v]
    const r1 = RS[v + 1]
    const rm = Math.max(r0, r1) + 1
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - rm))
    const ix1 = Math.min(W2 - 1, Math.ceil(Math.max(x0, x0 + dx) + rm))
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - rm))
    const iy1 = Math.min(H2 - 1, Math.ceil(Math.max(y0, y0 + dy) + rm))
    const z0 = PZ[v]
    const dz = PZ[v + 1] - z0
    const R0 = RAD[v]
    const dR = RAD[v + 1] - R0
    for (let py = iy0; py <= iy1; py++) {
      const cy = py + 0.5
      for (let px = ix0; px <= ix1; px++) {
        const cx = px + 0.5
        let t = len2 > 1e-12 ? ((cx - x0) * dx + (cy - y0) * dy) / len2 : 0
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const ox = cx - (x0 + t * dx)
        const oy = cy - (y0 + t * dy)
        const rs = r0 + (r1 - r0) * t
        const d2 = ox * ox + oy * oy
        if (d2 >= rs * rs) continue
        const zs = z0 + dz * t + (R0 + dR * t) * Math.sqrt(1 - d2 / (rs * rs))
        const idx = py * W2 + px
        if (zs > zbuf[idx]) {
          zbuf[idx] = zs
          gV[idx] = v
          gT[idx] = t
        }
      }
    }
  }

  // ---- pass 2: the shadow map, seen from the key light
  const KEY = vnorm([-0.55, 0.62, 0.56])
  const lz = KEY
  const lx = vnorm(vcross([0, 1, 0], lz))
  const ly = vcross(lz, lx)
  const LA = new Float64Array(nv)
  const LB = new Float64Array(nv)
  const LD = new Float64Array(nv)
  let minA = Infinity
  let maxA = -Infinity
  let minB = Infinity
  let maxB = -Infinity
  let maxR = 0
  for (let v = 0; v < nv; v++) {
    const p = [PX[v], PY[v], PZ[v]]
    LA[v] = vdot(p, lx)
    LB[v] = vdot(p, ly)
    LD[v] = vdot(p, lz)
    minA = Math.min(minA, LA[v])
    maxA = Math.max(maxA, LA[v])
    minB = Math.min(minB, LB[v])
    maxB = Math.max(maxB, LB[v])
    maxR = Math.max(maxR, RAD[v])
  }
  const SMT = 1 // texel, in world px
  const pad = maxR + 24
  minA -= pad
  minB -= pad
  const SMW = Math.ceil((maxA + pad - minA) / SMT)
  const SMH = Math.ceil((maxB + pad - minB) / SMT)
  const sm = new Float32Array(SMW * SMH).fill(-1e9)
  for (let v = 0; v < nv; v++) {
    if (!SEG[v]) continue
    const x0 = (LA[v] - minA) / SMT
    const y0 = (LB[v] - minB) / SMT
    const dx = (LA[v + 1] - minA) / SMT - x0
    const dy = (LB[v + 1] - minB) / SMT - y0
    const len2 = dx * dx + dy * dy
    const r0 = RAD[v] / SMT
    const r1 = RAD[v + 1] / SMT
    const rm = Math.max(r0, r1) + 1
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - rm))
    const ix1 = Math.min(SMW - 1, Math.ceil(Math.max(x0, x0 + dx) + rm))
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - rm))
    const iy1 = Math.min(SMH - 1, Math.ceil(Math.max(y0, y0 + dy) + rm))
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        let t = len2 > 1e-12 ? ((px + 0.5 - x0) * dx + (py + 0.5 - y0) * dy) / len2 : 0
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const ox = px + 0.5 - (x0 + t * dx)
        const oy = py + 0.5 - (y0 + t * dy)
        const rs = r0 + (r1 - r0) * t
        const d2 = ox * ox + oy * oy
        if (d2 >= rs * rs) continue
        const d = LD[v] + (LD[v + 1] - LD[v]) * t + Math.sqrt(rs * rs - d2) * SMT
        const idx = py * SMW + px
        if (d > sm[idx]) sm[idx] = d
      }
    }
  }
  const smAt = (a, b) => {
    const x = Math.floor(a)
    const y = Math.floor(b)
    return x < 0 || y < 0 || x >= SMW || y >= SMH ? -1e9 : sm[y * SMW + x]
  }
  /** 1 = in the light; soft-edged, softer the further the blocker */
  const shadowAt = (px, py, pz) => {
    const a = (px * lx[0] + py * lx[1] + pz * lx[2] - minA) / SMT
    const b = (px * ly[0] + py * ly[1] + pz * ly[2] - minB) / SMT
    const d = px * lz[0] + py * lz[1] + pz * lz[2]
    const bias = 1.2
    let nb = 0
    let sum = 0
    for (const [u, w] of DISK12) {
      const z = smAt(a + u * 12, b + w * 12)
      if (z > d + bias) {
        nb++
        sum += z
      }
    }
    if (nb === 0) return 1
    const pen = Math.min(10, 1.2 + (sum / nb - d) * 0.06)
    let occ = 0
    for (const [u, w] of DISK20) if (smAt(a + u * pen, b + w * pen) > d + bias) occ++
    return 1 - (occ / DISK20.length) * 0.92
  }

  // ---- pass 3: contact occlusion from the z-buffer
  const ao = new Float32Array(W2 * H2).fill(1)
  const aoR = 9 * ss
  const aoTaps = disk(14).map(([u, w]) => [Math.round(u * aoR), Math.round(w * aoR)])
  for (let py = 0; py < H2; py++) {
    for (let px = 0; px < W2; px++) {
      const idx = py * W2 + px
      const v = gV[idx]
      if (v < 0) continue
      const z = zbuf[idx]
      const R = RAD[v]
      let occ = 0
      for (const [u, w] of aoTaps) {
        const x = px + u
        const y = py + w
        if (x < 0 || y < 0 || x >= W2 || y >= H2) continue
        const dz = zbuf[y * W2 + x] - z
        if (dz > R * 1.1) occ += smooth(R * 1.1, R * 2.2, dz) * (1 - smooth(R * 5, R * 9, dz))
      }
      ao[idx] = 1 - 0.55 * (occ / aoTaps.length)
    }
  }

  // ---- pass 4: shading
  const C = new Float32Array(W2 * H2 * 3)
  const A = new Float32Array(W2 * H2)
  const KC = [1.0, 0.9, 0.8]
  const KI = 1.95
  const FILL = vnorm([0.8, -0.1, 0.6])
  const FC = [0.95, 0.5, 0.56]
  const FI = 0.16
  const AMB = [0.028, 0.004, 0.009]
  const HALF = vnorm([KEY[0], KEY[1], KEY[2] + 1])
  const ALB = [0.235, 0.0105, 0.027]
  const RIM = [0.5, 0.035, 0.085]
  const F0 = [1.0, 0.64, 0.25] // polished gold
  const COPPER = [0.78, 0.25, 0.13] // on the way there
  const ORANGE = [0.4, 0.075, 0.02] // the twine, warming as it turns
  const PLIES = 3
  const HELIX = (42 * Math.PI) / 180
  const cosH = Math.cos(HELIX)
  const sinH = Math.sin(HELIX)
  const tanH = Math.tan(HELIX)
  const env = new Float64Array(3)
  /** the studio as a metal sees it; rough metal sees its lights broad and dim */
  const studio = (rx, ry, rz, shKey, rough) => {
    const az = Math.atan2(rx, rz)
    const wk = 1 + rough * 3.2
    const key =
      (3.2 / wk) *
      band(az, -0.95, 0.26 * wk, 0.26 * wk) *
      smooth(-0.75 - rough * 0.6, -0.25, ry) *
      (1 - smooth(0.8, 0.97 + rough, ry)) *
      shKey
    const side = (1.0 / wk) * band(az, 1.1, 0.2 * wk, 0.24 * wk) * smooth(-0.6 - rough * 0.6, -0.1, ry) * (1 - smooth(0.75, 0.95 + rough, ry))
    const top = (1.6 / (1 + rough * 1.5)) * smooth(0.55 - rough * 0.5, 0.9, ry)
    const front = 0.42 * band(az, 0, 0.7, 0.5 + rough) * (1 - smooth(0.4, 0.9 + rough, Math.abs(ry)))
    const floor = 0.1 * smooth(-0.3, -0.7, ry)
    const l = key + side + top + front + floor
    env[0] = 0.075 + l
    env[1] = 0.009 + l * 0.9
    env[2] = 0.02 + l * 0.76
  }

  for (let py = 0; py < H2; py++) {
    for (let px = 0; px < W2; px++) {
      const idx = py * W2 + px
      const v = gV[idx]
      if (v < 0) continue
      const t = gT[idx]
      const w = v + 1
      // the pixel's offset from the axis, in world units
      const sx = SX[v] + (SX[w] - SX[v]) * t
      const sy = SY[v] + (SY[w] - SY[v]) * t
      const sc = SC[v] + (SC[w] - SC[v]) * t
      const R = RAD[v] + (RAD[w] - RAD[v]) * t
      let ox = (px + 0.5 - sx) / sc
      let oy = -(py + 0.5 - sy) / sc
      let d2 = ox * ox + oy * oy
      if (d2 > R * R * 0.999) {
        const k = Math.sqrt((R * R * 0.999) / d2)
        ox *= k
        oy *= k
        d2 = R * R * 0.999
      }
      const hgt = Math.sqrt(R * R - d2)
      let tx = TX[v] + (TX[w] - TX[v]) * t
      let ty = TY[v] + (TY[w] - TY[v]) * t
      let tz = TZ[v] + (TZ[w] - TZ[v]) * t
      let tl = Math.hypot(tx, ty, tz) || 1
      tx /= tl
      ty /= tl
      tz /= tl
      let nx = ox / R
      let ny = oy / R
      let nz = hgt / R
      const cap = (CAP[v] === 1 && t === 0) || (CAP[v] === 2 && t === 1)
      if (!cap) {
        const nt = nx * tx + ny * ty + nz * tz
        nx -= tx * nt
        ny -= ty * nt
        nz -= tz * nt
        const nl = Math.hypot(nx, ny, nz)
        if (nl > 1e-6) {
          nx /= nl
          ny /= nl
          nz /= nl
        } else {
          nx = 0
          ny = 0
          nz = 1
        }
      }
      const qx = PX[v] + (PX[w] - PX[v]) * t
      const qy = PY[v] + (PY[w] - PY[v]) * t
      const qz = PZ[v] + (PZ[w] - PZ[v]) * t
      // the shadow is read a little off the surface, along the normal
      const sh = shadowAt(qx + nx * (R + 1.5), qy + ny * (R + 1.5), qz + nz * (R + 1.5))
      const a = ao[idx]
      const m = GOLD[v] + (GOLD[w] - GOLD[v]) * t
      const nv_ = nz > 0 ? nz : 0
      let cr = 0
      let cg = 0
      let cb = 0

      // twine turning to wire: the plies flatten first, then the cord
      // warms to copper-red satin, then polishes to gold
      const metal = smooth(0.12, 0.85, m)
      const tw = 1 - smooth(0, 0.6, m)
      if (metal < 1) {
        // twine: three plies wound round the axis, fibres along each ply
        let fx = FX[v] + (FX[w] - FX[v]) * t
        let fy = FY[v] + (FY[w] - FY[v]) * t
        let fz = FZ[v] + (FZ[w] - FZ[v]) * t
        const ft = fx * tx + fy * ty + fz * tz
        fx -= tx * ft
        fy -= ty * ft
        fz -= tz * ft
        tl = Math.hypot(fx, fy, fz) || 1
        fx /= tl
        fy /= tl
        fz /= tl
        const bx = ty * fz - tz * fy
        const by = tz * fx - tx * fz
        const bz = tx * fy - ty * fx
        const phi = Math.atan2(nx * bx + ny * by + nz * bz, nx * fx + ny * fy + nz * fz)
        const s = S[v] + (S[w] - S[v]) * t
        const pitch = (TAU * R) / tanH
        const q = ((phi - (TAU * s) / pitch) * PLIES) / TAU
        const fl = Math.floor(q)
        const cpl = 2 * (q - fl) - 1
        const ply = ((fl % PLIES) + PLIES) % PLIES
        // round the circumference (T × N), along the ply, and across it
        const ccx = ty * nz - tz * ny
        const ccy = tz * nx - tx * nz
        const ccz = tx * ny - ty * nx
        const hx = tx * cosH + ccx * sinH
        const hy = ty * cosH + ccy * sinH
        const hz = tz * cosH + ccz * sinH
        const ax = ccx * cosH - tx * sinH
        const ay = ccy * cosH - ty * sinH
        const az = ccz * cosH - tz * sinH
        const bulge = 0.9 * tw
        let mx = nx + ax * cpl * bulge
        let my = ny + ay * cpl * bulge
        let mz = nz + az * cpl * bulge
        tl = Math.hypot(mx, my, mz) || 1
        mx /= tl
        my /= tl
        mz /= tl
        const groove = 1 - 0.55 * smooth(0.68, 1, Math.abs(cpl)) * tw
        const fib =
          1 +
          tw *
            (-0.28 +
              0.4 * noise2(cpl * 6 + ply * 17.3 + CORD[v] * 5.1, s * 0.05 + ply * 3.7) +
              0.22 * noise2(cpl * 15 + ply * 7.1, s * 0.16 + CORD[v]))
        const dk = Math.max(0, (mx * KEY[0] + my * KEY[1] + mz * KEY[2] + 0.1) / 1.1) * sh
        const df = Math.max(0, (mx * FILL[0] + my * FILL[1] + mz * FILL[2] + 0.3) / 1.3)
        const th = hx * HALF[0] + hy * HALF[1] + hz * HALF[2]
        const sinTH = Math.max(0, 1 - th * th)
        const spec = (Math.pow(sinTH, 34) * 0.11 + Math.pow(sinTH, 7) * 0.035) * sh * groove * fib
        const rim = Math.pow(1 - nv_, 3) * 0.22
        const g = groove * a
        const warm = smooth(0.15, 0.7, m)
        const al0 = ALB[0] + (ORANGE[0] - ALB[0]) * warm
        const al1 = ALB[1] + (ORANGE[1] - ALB[1]) * warm
        const al2 = ALB[2] + (ORANGE[2] - ALB[2]) * warm
        cr = al0 * fib * (KC[0] * KI * dk + FC[0] * FI * df + (AMB[0] / ALB[0]) * 0.3) * g + spec * 1.0 * a + RIM[0] * rim * a
        cg = al1 * fib * (KC[1] * KI * dk + FC[1] * FI * df + (AMB[1] / ALB[1]) * 0.3) * g + spec * 0.3 * a + RIM[1] * rim * a
        cb = al2 * fib * (KC[2] * KI * dk + FC[2] * FI * df + (AMB[2] / ALB[2]) * 0.3) * g + spec * 0.37 * a + RIM[2] * rim * a
      }
      if (metal > 0) {
        // the wire: the studio in a metal, copper-red and rough on the way, polished gold at the end
        const rough = 0.9 * (1 - smooth(0.15, 1, m))
        const rx = 2 * nv_ * nx
        const ry = 2 * nv_ * ny
        const rz = 2 * nv_ * nz - 1
        studio(rx, ry, rz, sh, rough)
        const fr = Math.pow(1 - nv_, 5) * (1 - rough)
        const brushed = 0.94 + 0.12 * noise2(S[v] * 0.02, CORD[v] * 9.7)
        const dk = Math.max(0, nx * KEY[0] + ny * KEY[1] + nz * KEY[2]) * sh
        const gold = smooth(0.3, 1, m)
        const f0 = COPPER[0] + (F0[0] - COPPER[0]) * gold
        const f1 = COPPER[1] + (F0[1] - COPPER[1]) * gold
        const f2 = COPPER[2] + (F0[2] - COPPER[2]) * gold
        const gr = ((f0 + (1 - f0) * fr) * env[0] * brushed + f0 * 0.1 * dk) * a
        const gg = ((f1 + (1 - f1) * fr) * env[1] * brushed + f1 * 0.1 * dk) * a
        const gb = ((f2 + (1 - f2) * fr) * env[2] * brushed + f2 * 0.1 * dk) * a
        cr = cr * (1 - metal) + gr * metal
        cg = cg * (1 - metal) + gg * metal
        cb = cb * (1 - metal) + gb * metal
      }
      C[idx * 3] = cr
      C[idx * 3 + 1] = cg
      C[idx * 3 + 2] = cb
      A[idx] = 1
    }
  }

  // ---- pass 5: loose fibres on the twine, lit from behind at the edges
  const rnd = mulberry32(seed * 7919 + 13)
  const hairSeg = (p0, p1, alpha, col) => {
    const s0 = FOCAL / (FOCAL - p0[2])
    const s1 = FOCAL / (FOCAL - p1[2])
    const x0 = W2 / 2 + p0[0] * s0 * ss
    const y0 = H2 / 2 - p0[1] * s0 * ss
    const x1 = W2 / 2 + p1[0] * s1 * ss
    const y1 = H2 / 2 - p1[1] * s1 * ss
    const dx = x1 - x0
    const dy = y1 - y0
    const len2 = dx * dx + dy * dy
    const rh = 0.3 * s0 * ss
    const rm = rh + 1
    const ix0 = Math.max(0, Math.floor(Math.min(x0, x1) - rm))
    const ix1 = Math.min(W2 - 1, Math.ceil(Math.max(x0, x1) + rm))
    const iy0 = Math.max(0, Math.floor(Math.min(y0, y1) - rm))
    const iy1 = Math.min(H2 - 1, Math.ceil(Math.max(y0, y1) + rm))
    for (let py = iy0; py <= iy1; py++) {
      for (let px = ix0; px <= ix1; px++) {
        let t = len2 > 1e-12 ? ((px + 0.5 - x0) * dx + (py + 0.5 - y0) * dy) / len2 : 0
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const ox = px + 0.5 - (x0 + t * dx)
        const oy = py + 0.5 - (y0 + t * dy)
        const cov = clamp01((rh + 0.6 - Math.sqrt(ox * ox + oy * oy)) / 1.2)
        if (cov <= 0) continue
        const idx = py * W2 + px
        if (p0[2] + (p1[2] - p0[2]) * t < zbuf[idx] - 0.4) continue
        const k = alpha * cov
        C[idx * 3] = C[idx * 3] * (1 - k) + col[0] * k
        C[idx * 3 + 1] = C[idx * 3 + 1] * (1 - k) + col[1] * k
        C[idx * 3 + 2] = C[idx * 3 + 2] * (1 - k) + col[2] * k
        A[idx] = A[idx] * (1 - k) + k
      }
    }
  }
  for (let v = 0; v < nv; v++) {
    if (!SEG[v]) continue
    const tw = 1 - smooth(0, 0.6, GOLD[v])
    if (tw <= 0.02) continue
    const expected = (S[v + 1] - S[v]) * 1.5 * FUZZ[CORD[v]] * tw * tw
    let count = Math.floor(expected)
    if (rnd() < expected - count) count++
    for (let h = 0; h < count; h++) {
      const t = rnd()
      const w = v + 1
      const T = vnorm([TX[v] + (TX[w] - TX[v]) * t, TY[v] + (TY[w] - TY[v]) * t, TZ[v] + (TZ[w] - TZ[v]) * t])
      const f = vnorm(vsub([FX[v], FY[v], FZ[v]], vmul(T, vdot(T, [FX[v], FY[v], FZ[v]]))))
      const b = vcross(T, f)
      const ang = rnd() * TAU
      const nrm = vadd(vmul(f, Math.cos(ang)), vmul(b, Math.sin(ang)))
      const R = RAD[v] + (RAD[w] - RAD[v]) * t
      const base = [PX[v] + (PX[w] - PX[v]) * t, PY[v] + (PY[w] - PY[v]) * t, PZ[v] + (PZ[w] - PZ[v]) * t]
      let pos = vadd(base, vmul(nrm, R * 0.9))
      const jitter = vnorm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5])
      const along = (rnd() < 0.5 ? -1 : 1) * (0.6 + 0.8 * rnd())
      let dir = vnorm(vadd(vadd(vmul(nrm, 0.18 + 0.4 * rnd()), vmul(T, along)), vmul(jitter, 0.25)))
      const curl = vmul(vnorm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), 0.9)
      const len = R * (0.25 + 1.1 * Math.pow(rnd(), 3))
      const shR = shadowAt(pos[0] + nrm[0] * 2, pos[1] + nrm[1] * 2, pos[2] + nrm[2] * 2)
      const kd = Math.sqrt(Math.max(0, 1 - vdot(dir, KEY) ** 2)) * shR * 0.85 + 0.1
      const back = Math.pow(1 - Math.abs(nrm[2]), 2) * 0.45
      const col = [0, 1, 2].map((c) => ALB[c] * 1.1 * KC[c] * KI * kd + RIM[c] * back)
      const alpha = (0.4 + 0.3 * rnd()) * tw
      const steps = 5
      for (let st = 0; st < steps; st++) {
        const next = vadd(pos, vmul(dir, len / steps))
        hairSeg(pos, next, alpha * (1 - (st / steps) * 0.65), col)
        dir = vnorm(vadd(dir, vmul(curl, 1 / steps)))
        pos = next
      }
    }
  }

  // ---- pass 6: down to size, over the ground, a little bloom, the tone curve
  const n = W * H
  const sub = new Float32Array(n * 3)
  const cov = new Float32Array(n)
  const inv = 1 / (ss * ss)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (let j = 0; j < ss; j++) {
        for (let i = 0; i < ss; i++) {
          const idx = (y * ss + j) * W2 + x * ss + i
          r += C[idx * 3]
          g += C[idx * 3 + 1]
          b += C[idx * 3 + 2]
          a += A[idx]
        }
      }
      const o = y * W + x
      sub[o * 3] = r * inv
      sub[o * 3 + 1] = g * inv
      sub[o * 3 + 2] = b * inv
      cov[o] = a * inv
    }
  }
  // bloom: the brightest gold, blurred at a quarter size
  const q = 4
  const QW = W / q
  const QH = H / q
  const bright = new Float32Array(QW * QH * 3)
  for (let y = 0; y < QH; y++) {
    for (let x = 0; x < QW; x++) {
      for (let j = 0; j < q; j++) {
        for (let i = 0; i < q; i++) {
          const o = ((y * q + j) * W + x * q + i) * 3
          const l = 0.2126 * sub[o] + 0.7152 * sub[o + 1] + 0.0722 * sub[o + 2]
          const k = Math.max(0, l - 0.85) / (l + 1e-6)
          for (let c = 0; c < 3; c++) bright[(y * QW + x) * 3 + c] += (sub[o + c] * k) / (q * q)
        }
      }
    }
  }
  const bloomA = gaussBlur(bright, QW, QH, 2.5)
  const bloomB = gaussBlur(bright, QW, QH, 9)
  const sampleQ = (buf, x, y, c) => {
    const fx = Math.min(QW - 1.001, Math.max(0, x / q - 0.5))
    const fy = Math.min(QH - 1.001, Math.max(0, y / q - 0.5))
    const x0 = Math.floor(fx)
    const y0 = Math.floor(fy)
    const ux = fx - x0
    const uy = fy - y0
    const at = (xx, yy) => buf[(yy * QW + xx) * 3 + c]
    return (at(x0, y0) * (1 - ux) + at(x0 + 1, y0) * ux) * (1 - uy) + (at(x0, y0 + 1) * (1 - ux) + at(x0 + 1, y0 + 1) * ux) * uy
  }
  const out = new Float32Array(n * 3)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const o = y * W + x
      for (let c = 0; c < 3; c++) {
        const lin = toLin(ground[o * 3 + c]) * (1 - cov[o]) + sub[o * 3 + c]
        const glow = sampleQ(bloomA, x, y, c) * 0.14 + sampleQ(bloomB, x, y, c) * 0.07
        out[o * 3 + c] = toSrgb(shoulder(lin + glow))
      }
    }
  }
  return out
}
