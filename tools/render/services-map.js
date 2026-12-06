/**
 * The services map (1405/09, second version: the first read as a toy): a dark
 * lacquered map slab like a watch dial — fine gold-engraved topography, routes
 * inlaid flush in gold, the brand logo in a medallion at the centre, four gold
 * studs as the destinations (the services, in no order) and a small smart
 * navigator with AI on it (the assistant).
 *
 * Rendered by tools/render/services-map.mjs into public/site-images/services-map-*.webp:
 *   base          every route at rest
 *   route-0..3    the same with one route lit (the service in view)
 *   flag          the flag that drops onto a destination
 * and the destinations' screen positions into lib/content/services-map.json.
 * Hex literals are fine here: this file never ships to the browser.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const W = 1600
const H = 1300

// slab footprint (x by z) and its top surface height
const SX = 6.4
const SZ = 4.6
const TOP = 0.36
const YAW = -0.32 // the whole map turned a little, for a less diagrammatic view

// destinations (x, z), one toward each corner; routes leave the medallion's rim
const DEST = [
  [2.25, -1.45],
  [-2.2, -1.5],
  [2.3, 1.35],
  [-2.25, 1.4],
]
const BEND = [0.5, -0.5, -0.45, 0.45]
const NAV = [0.15, 1.6]

function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function routeCurve(i, y = 0) {
  const [x, z] = DEST[i]
  const end = new THREE.Vector3(x, y, z)
  const dir = end.clone().setY(0).normalize()
  const len = Math.hypot(x, z)
  const perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(BEND[i] * 1.8)
  const start = dir.clone().multiplyScalar(0.86).setY(y)
  const stop = end.clone().sub(dir.clone().multiplyScalar(0.2)).setY(y)
  const c1 = dir.clone().multiplyScalar(len * 0.4).add(perp).setY(y)
  const c2 = dir.clone().multiplyScalar(len * 0.66).sub(perp).setY(y)
  return new THREE.CubicBezierCurve3(start, c1, c2, stop)
}

/** the dial: near-black burgundy lacquer, gold hairline topography, a faint
 *  survey grid, the routes engraved — and, when one is lit, its glow */
function topTexture(lit) {
  const S = 2400
  const c = document.createElement('canvas')
  c.width = S
  c.height = Math.round((S * SZ) / SX)
  const g = c.getContext('2d')
  const Wc = c.width
  const Hc = c.height
  const grd = g.createRadialGradient(Wc * 0.42, Hc * 0.35, 0, Wc * 0.5, Hc * 0.5, Wc * 0.7)
  grd.addColorStop(0, '#2a0d17')
  grd.addColorStop(1, '#12060a')
  g.fillStyle = grd
  g.fillRect(0, 0, Wc, Hc)
  const toPx = (x, z) => [((x + SX / 2) / SX) * Wc, ((z + SZ / 2) / SZ) * Hc]

  // survey grid
  g.strokeStyle = 'rgba(216,179,133,0.06)'
  g.lineWidth = 1.5
  for (let x = 0; x <= Wc; x += Wc / 16) {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, Hc)
    g.stroke()
  }
  for (let y = 0; y <= Hc; y += Wc / 16) {
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(Wc, y)
    g.stroke()
  }

  // topography: many fine wobbling rings around a handful of summits
  const r = rng(29)
  const hills = [
    [-1.9, -0.9, 16, 0.95],
    [1.7, -1.3, 13, 0.85],
    [-1.2, 1.4, 12, 0.8],
    [1.9, 1.2, 15, 0.9],
    [0.3, -1.9, 7, 0.55],
    [-2.9, 0.4, 8, 0.6],
  ]
  for (const [hx, hz, n, sc] of hills) {
    const ph = r() * 10
    const [cx, cy] = toPx(hx, hz)
    for (let k = 1; k <= n; k++) {
      const major = k % 4 === 0
      g.strokeStyle = major ? 'rgba(216,179,133,0.32)' : 'rgba(216,179,133,0.15)'
      g.lineWidth = major ? 2.2 : 1.3
      g.beginPath()
      for (let a = 0; a <= Math.PI * 2 + 0.02; a += 0.03) {
        const wob = 1 + 0.16 * Math.sin(a * 3 + ph + k * 0.25) + 0.08 * Math.sin(a * 5 - ph + k * 0.1) + 0.04 * Math.sin(a * 9 + k)
        const rr = k * 26 * sc * wob
        const x = cx + Math.cos(a) * rr * 1.2
        const y = cy + Math.sin(a) * rr
        a === 0 ? g.moveTo(x, y) : g.lineTo(x, y)
      }
      g.stroke()
    }
  }

  // the routes, engraved; the lit one glows
  for (let i = 0; i < DEST.length; i++) {
    const pts = routeCurve(i).getPoints(240).map((p) => toPx(p.x, p.z))
    const trace = (w, style, blur = 0, color = 'transparent') => {
      g.save()
      g.shadowBlur = blur
      g.shadowColor = color
      g.strokeStyle = style
      g.lineWidth = w
      g.lineCap = 'round'
      g.beginPath()
      pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)))
      g.stroke()
      g.restore()
    }
    if (i === lit) {
      trace(26, 'rgba(255,196,110,0.16)', 60, 'rgba(255,190,100,0.9)')
      trace(10, 'rgba(255,214,150,0.55)', 24, 'rgba(255,200,120,1)')
      trace(4, '#fff0d2')
    } else {
      trace(7, 'rgba(0,0,0,0.55)')
      trace(3, 'rgba(216,179,133,0.75)')
    }
  }
  // a glow pool under the lit destination
  if (lit >= 0) {
    const [dx, dy] = toPx(...DEST[lit])
    const gl = g.createRadialGradient(dx, dy, 0, dx, dy, 120)
    gl.addColorStop(0, 'rgba(255,200,120,0.55)')
    gl.addColorStop(1, 'rgba(255,200,120,0)')
    g.fillStyle = gl
    g.fillRect(dx - 130, dy - 130, 260, 260)
  }

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return t
}

/** the navigator's black glass face: a fine "AI" and a thin dial ring */
function faceTexture() {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(S * 0.38, S * 0.32, 0, S / 2, S / 2, S / 2)
  grd.addColorStop(0, '#232329')
  grd.addColorStop(1, '#060608')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  g.strokeStyle = 'rgba(255,210,150,0.35)'
  g.lineWidth = 3
  g.beginPath()
  g.arc(S / 2, S / 2, S * 0.4, 0, Math.PI * 2)
  g.stroke()
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * Math.PI * 2
    const r1 = S * (k % 5 === 0 ? 0.43 : 0.445)
    g.strokeStyle = k % 5 === 0 ? 'rgba(255,215,160,0.7)' : 'rgba(255,215,160,0.3)'
    g.lineWidth = k % 5 === 0 ? 4 : 2
    g.beginPath()
    g.moveTo(S / 2 + Math.cos(a) * r1, S / 2 + Math.sin(a) * r1)
    g.lineTo(S / 2 + Math.cos(a) * S * 0.47, S / 2 + Math.sin(a) * S * 0.47)
    g.stroke()
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '600 150px Inter'
  g.shadowColor = 'rgba(255,190,110,0.95)'
  g.shadowBlur = 36
  g.fillStyle = '#ffd9a0'
  g.fillText('AI', S / 2, S / 2 + 6)
  g.shadowBlur = 0
  g.fillStyle = '#fff4e0'
  g.fillText('AI', S / 2, S / 2 + 6)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const M = {
  gold: () => new THREE.MeshPhysicalMaterial({ color: '#e2bb78', metalness: 1, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.08 }),
  goldSatin: () => new THREE.MeshPhysicalMaterial({ color: '#cfa766', metalness: 1, roughness: 0.34 }),
  goldLit: () => new THREE.MeshPhysicalMaterial({ color: '#ffe0a8', metalness: 1, roughness: 0.12, emissive: '#ffb650', emissiveIntensity: 0.9 }),
  lacquer: (map) => new THREE.MeshPhysicalMaterial({ color: '#ffffff', map, roughness: 0.45, clearcoat: 0.55, clearcoatRoughness: 0.18, envMapIntensity: 0.4 }),
  body: () => new THREE.MeshPhysicalMaterial({ color: '#1c0910', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
  burgundy: () => new THREE.MeshPhysicalMaterial({ color: '#7a1233', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
  medallion: () => new THREE.MeshPhysicalMaterial({ color: '#2a0611', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
  glass: (map) => new THREE.MeshPhysicalMaterial({ color: '#ffffff', map, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }),
  steel: () => new THREE.MeshPhysicalMaterial({ color: '#c9c6c2', metalness: 1, roughness: 0.22 }),
}

const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 8, Math.min(r, w / 2, h / 2, d / 2))

async function loadTexture(url) {
  const t = await new THREE.TextureLoader().loadAsync(url)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return t
}

function stage(w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(w, h)
  renderer.setClearColor(0x000000, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.02).texture
  scene.environmentIntensity = 0.65
  const key = new THREE.DirectionalLight('#fff1dc', 2.6)
  key.position.set(-7, 11, 6)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  key.shadow.radius = 10
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.02
  const sc = key.shadow.camera
  sc.left = sc.bottom = -8
  sc.right = sc.top = 8
  sc.near = 1
  sc.far = 40
  const rim = new THREE.DirectionalLight('#ffd39c', 2.2)
  rim.position.set(7, 3.5, -8)
  const fill = new THREE.DirectionalLight('#ffe9d2', 0.5)
  fill.position.set(4, 5, 9)
  scene.add(key, rim, fill)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.3 }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  const camera = new THREE.PerspectiveCamera(22, w / h, 0.1, 100)
  camera.position.set(0.5, 10.6, 13.4)
  camera.lookAt(0, 0.05, 0.2)
  const add = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], parent = scene) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(...pos)
    m.rotation.set(...rot)
    m.castShadow = true
    m.receiveShadow = true
    parent.add(m)
    return m
  }
  return { renderer, scene, camera, add }
}

function roundedRect(sh, w, h, r) {
  sh.moveTo(-w / 2 + r, -h / 2)
  sh.lineTo(w / 2 - r, -h / 2)
  sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  sh.lineTo(w / 2, h / 2 - r)
  sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  sh.lineTo(-w / 2 + r, h / 2)
  sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  sh.lineTo(-w / 2, -h / 2 + r)
  sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
}

async function buildMap(s, lit) {
  const { add, scene } = s
  const map = new THREE.Group()
  map.rotation.y = YAW
  scene.add(map)
  s.map = map
  const A = (geo, mat, pos, rot) => add(geo, mat, pos, rot, map)

  // the slab: a thin gold base, the dark body, the lacquered dial on top
  A(rbox(SX + 0.16, 0.08, SZ + 0.16, 0.3), M.gold(), [0, 0.04, 0])
  A(rbox(SX, TOP - 0.06, SZ, 0.26), M.body(), [0, 0.06 + (TOP - 0.06) / 2, 0])
  const tex = topTexture(lit)
  // the dial plane is inset from the slab's edge; crop the texture to match
  tex.repeat.set((SX - 0.3) / SX, (SZ - 0.3) / SZ)
  tex.offset.set(0.15 / SX, 0.15 / SZ)
  const dial = A(new THREE.PlaneGeometry(SX - 0.3, SZ - 0.3), M.lacquer(tex), [0, TOP + 0.002, 0], [-Math.PI / 2, 0, 0])
  dial.castShadow = false
  // a fine gold bezel around the dial
  const bezel = new THREE.Shape()
  roundedRect(bezel, SX - 0.06, SZ - 0.06, 0.24)
  const hole = new THREE.Path()
  roundedRect(hole, SX - 0.3, SZ - 0.3, 0.14)
  bezel.holes.push(hole)
  A(
    new THREE.ExtrudeGeometry(bezel, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 12 }),
    M.gold(),
    [0, TOP + 0.035, 0],
    [Math.PI / 2, 0, 0],
  )

  // inlaid route wires, a hair above the engraving
  for (let i = 0; i < DEST.length; i++) {
    const on = i === lit
    A(new THREE.TubeGeometry(routeCurve(i, TOP + 0.006), 240, on ? 0.016 : 0.011, 12, false), on ? M.goldLit() : M.goldSatin())
    // destination: a precise gold stud with a burgundy enamel centre
    const [x, z] = DEST[i]
    A(new THREE.CylinderGeometry(0.2, 0.22, 0.07, 64), on ? M.goldLit() : M.gold(), [x, TOP + 0.035, z])
    A(new THREE.CylinderGeometry(0.13, 0.13, 0.075, 64), M.burgundy(), [x, TOP + 0.04, z])
    A(new THREE.TorusGeometry(0.29, 0.008, 8, 96), on ? M.goldLit() : M.goldSatin(), [x, TOP + 0.01, z], [Math.PI / 2, 0, 0])
  }

  // the medallion: a gold ring, a deep burgundy enamel disc, the logo
  A(new THREE.CylinderGeometry(0.86, 0.9, 0.1, 128), M.gold(), [0, TOP + 0.05, 0])
  A(new THREE.TorusGeometry(0.9, 0.025, 16, 128), M.gold(), [0, TOP + 0.1, 0], [Math.PI / 2, 0, 0])
  A(new THREE.CylinderGeometry(0.78, 0.78, 0.13, 128), M.medallion(), [0, TOP + 0.065, 0])
  const logoTex = await loadTexture('/public/brand/ez-monogram-light.webp')
  const aspect = logoTex.image.width / logoTex.image.height
  const logo = A(
    new THREE.PlaneGeometry(1.1, 1.1 / aspect),
    new THREE.MeshPhysicalMaterial({ map: logoTex, transparent: true, roughness: 0.2, metalness: 0.35, clearcoat: 1 }),
    [0, TOP + 0.133, 0.02],
  )
  logo.rotation.set(-Math.PI / 2, 0, 0)
  logo.rotateZ(-YAW) // read straight to the camera
  logo.castShadow = false

  // the navigator: a slim steel disc, black glass dial, a thin light ring
  const nav = new THREE.Group()
  nav.position.set(NAV[0], TOP, NAV[1])
  map.add(nav)
  const prof = [
    [0, 0],
    [0.4, 0],
    [0.44, 0.02],
    [0.46, 0.07],
    [0.46, 0.13],
    [0.43, 0.16],
    [0, 0.16],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  add(new THREE.LatheGeometry(prof, 128), M.steel(), [0, 0, 0], [0, 0, 0], nav)
  const ringMat = new THREE.MeshPhysicalMaterial({ color: '#ffd6a0', emissive: '#ffb04a', emissiveIntensity: 2.2, roughness: 0.3 })
  const ring = add(new THREE.TorusGeometry(0.445, 0.01, 12, 128), ringMat, [0, 0.135, 0], [Math.PI / 2, 0, 0], nav)
  ring.castShadow = false
  const face = add(new THREE.CircleGeometry(0.4, 128), M.glass(faceTexture()), [0, 0.162, 0], [-Math.PI / 2, 0, 0], nav)
  face.rotation.set(-Math.PI / 2, 0, 0)
  face.rotateZ(-YAW)
  face.castShadow = false
  const glow = new THREE.PointLight('#ffb04a', 0.8, 1.6, 2)
  glow.position.set(0, 0.25, 0)
  nav.add(glow)
}

async function buildFlag(s) {
  const { add, scene } = s
  scene.children.filter((o) => o.material instanceof THREE.ShadowMaterial).forEach((o) => (o.visible = false))
  const g = new THREE.Group()
  scene.add(g)
  add(new THREE.CylinderGeometry(0.3, 0.33, 0.07, 64), M.gold(), [0, 0.035, 0], [0, 0, 0], g)
  add(new THREE.CylinderGeometry(0.026, 0.026, 2.7, 24), M.gold(), [0, 1.4, 0], [0, 0, 0], g)
  add(new THREE.SphereGeometry(0.06, 32, 16), M.gold(), [0, 2.77, 0], [0, 0, 0], g)
  // a slim satin pennant, softly curved
  const sh = new THREE.Shape()
  sh.moveTo(0, 0)
  sh.lineTo(1.05, -0.06)
  sh.lineTo(1.05, -0.56)
  sh.lineTo(0, -0.62)
  sh.closePath()
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 })
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + Math.sin(pos.getX(i) * 2.6) * 0.07)
  geo.computeVertexNormals()
  const satin = new THREE.MeshPhysicalMaterial({ color: '#7a1233', roughness: 0.38, sheen: 1, sheenColor: '#ff9fb4', sheenRoughness: 0.4, clearcoat: 0.3 })
  add(geo, satin, [0.03, 2.66, -0.01], [0, 0, 0], g)
  g.rotation.y = -0.55
  s.camera.position.set(0, 2.4, 7.8)
  s.camera.fov = 26
  s.camera.updateProjectionMatrix()
  s.camera.lookAt(0.3, 1.45, 0)
}

function project(s, local) {
  const v = local.clone()
  s.map.localToWorld(v)
  const p = v.project(s.camera)
  return [Number(((p.x + 1) / 2).toFixed(4)), Number(((1 - p.y) / 2).toFixed(4))]
}

const SCENES = {
  base: { w: W, h: H, build: (s) => buildMap(s, -1) },
  'route-0': { w: W, h: H, build: (s) => buildMap(s, 0) },
  'route-1': { w: W, h: H, build: (s) => buildMap(s, 1) },
  'route-2': { w: W, h: H, build: (s) => buildMap(s, 2) },
  'route-3': { w: W, h: H, build: (s) => buildMap(s, 3) },
  flag: { w: 800, h: 1100, build: buildFlag },
}

window.SCENE_NAMES = Object.keys(SCENES)
window.renderScene = async (name) => {
  await document.fonts.load('600 150px Inter')
  const def = SCENES[name]
  const s = stage(def.w * 2, def.h * 2)
  await def.build(s)
  s.renderer.render(s.scene, s.camera)
  const url = s.renderer.domElement.toDataURL('image/png')
  let points = null
  if (name === 'base') {
    points = {
      dest: DEST.map(([x, z]) => project(s, new THREE.Vector3(x, TOP + 0.07, z))),
      centre: project(s, new THREE.Vector3(0, TOP + 0.13, 0)),
      navigator: project(s, new THREE.Vector3(NAV[0], TOP + 0.16, NAV[1])),
    }
  }
  s.renderer.dispose()
  return { url, points }
}
window.READY = true
