/**
 * The services map (1405/09): a modern ceramic map slab with the brand logo at
 * its centre, four gold routes out to four destinations (the services, in no
 * order), and a smart "navigator" puck with AI on it (the assistant).
 *
 * Rendered by tools/render/services-map.mjs into public/site-images/services-map-*.webp:
 *   base          every route at rest
 *   route-0..3    the same, with one route lit (the service in view)
 *   flag          the flag that drops onto a destination
 * and writes the destinations' screen positions to services-map.json, so the
 * page can drop the flags exactly onto them. Hex literals are fine here: this
 * file never ships to the browser.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const W = 1600
const H = 1400

const P = {
  cream: '#efe6d8',
  creamDeep: '#e2d3bd',
  burgundy: '#6A0D2B',
  burgundyDeep: '#3a0716',
  gold: '#d9b16a',
}

function rng(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const M = {
  gold: () => new THREE.MeshPhysicalMaterial({ color: P.gold, metalness: 1, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.1 }),
  goldSoft: () => new THREE.MeshPhysicalMaterial({ color: '#b39260', metalness: 0.85, roughness: 0.55 }),
  goldLit: () =>
    new THREE.MeshPhysicalMaterial({ color: '#f0cf8a', metalness: 1, roughness: 0.15, emissive: '#f0b552', emissiveIntensity: 1.1, clearcoat: 1 }),
  ceramic: (map) => new THREE.MeshPhysicalMaterial({ color: '#ffffff', map, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  ceramicSide: () => new THREE.MeshPhysicalMaterial({ color: P.creamDeep, roughness: 0.6, clearcoat: 0.2 }),
  burgundy: () => new THREE.MeshPhysicalMaterial({ color: P.burgundy, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
  burgundyDeep: () => new THREE.MeshPhysicalMaterial({ color: P.burgundyDeep, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
  blackGlass: (map) => new THREE.MeshPhysicalMaterial({ color: map ? '#ffffff' : '#0b0b0e', map, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0.1 }),
  aluminium: () => new THREE.MeshPhysicalMaterial({ color: '#d9d6d0', metalness: 1, roughness: 0.3 }),
}

const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2, h / 2, d / 2))

/** the slab's top: cream with faint topographic contours and a fine grain */
function topTexture() {
  const S = 2048
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(S * 0.45, S * 0.4, 0, S * 0.5, S * 0.5, S * 0.75)
  grd.addColorStop(0, '#f3e9da')
  grd.addColorStop(1, '#e3d3bb')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  // contour lines: a few hills, each drawn as wobbly concentric rings
  const r = rng(11)
  const hills = [
    [0.22, 0.25, 9],
    [0.78, 0.3, 7],
    [0.3, 0.78, 8],
    [0.75, 0.74, 9],
    [0.52, 0.5, 4],
  ]
  g.lineWidth = 2.2
  for (const [hx, hy, n] of hills) {
    const ph = r() * 10
    for (let k = 1; k <= n; k++) {
      g.strokeStyle = `rgba(106,13,43,${0.1 + (k % 3 === 0 ? 0.07 : 0)})`
      g.beginPath()
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.04) {
        const wob = 1 + 0.14 * Math.sin(a * 3 + ph + k * 0.3) + 0.07 * Math.sin(a * 5 - ph)
        const rr = k * 34 * wob
        const x = hx * S + Math.cos(a) * rr * 1.15
        const y = hy * S + Math.sin(a) * rr
        a === 0 ? g.moveTo(x, y) : g.lineTo(x, y)
      }
      g.stroke()
    }
  }
  // a faint survey grid of dots
  g.fillStyle = 'rgba(106,13,43,0.13)'
  for (let y = 64; y < S; y += 128) for (let x = 64; x < S; x += 128) {
    g.beginPath()
    g.arc(x, y, 3, 0, Math.PI * 2)
    g.fill()
  }
  // grain
  const img = g.getImageData(0, 0, S, S)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 7
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** the navigator's black glass face with a glowing "AI" */
function puckTexture() {
  const S = 512
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(S * 0.4, S * 0.35, 0, S / 2, S / 2, S / 2)
  grd.addColorStop(0, '#2a2a30')
  grd.addColorStop(1, '#09090c')
  g.fillStyle = grd
  g.fillRect(0, 0, S, S)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '800 200px Inter'
  g.shadowColor = 'rgba(255,200,120,0.9)'
  g.shadowBlur = 40
  g.fillStyle = '#ffd99a'
  g.fillText('AI', S / 2, S / 2 + 8)
  g.shadowBlur = 0
  g.fillStyle = '#fff1d6'
  g.fillText('AI', S / 2, S / 2 + 8)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

async function loadTexture(url) {
  const t = await new THREE.TextureLoader().loadAsync(url)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function stage(w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(w, h)
  renderer.setClearColor(0x000000, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.94
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.85
  const key = new THREE.DirectionalLight('#fff4e2', 2.3)
  key.position.set(-6, 12, 7)
  key.castShadow = true
  key.shadow.mapSize.set(4096, 4096)
  key.shadow.radius = 8
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.02
  const sc = key.shadow.camera
  sc.left = sc.bottom = -7
  sc.right = sc.top = 7
  sc.near = 1
  sc.far = 40
  const rim = new THREE.DirectionalLight('#ffe0b8', 0.8)
  rim.position.set(6, 4, -6)
  scene.add(key, rim, new THREE.HemisphereLight('#ffffff', '#e9dcc8', 0.3))
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.02
  ground.receiveShadow = true
  scene.add(ground)
  const camera = new THREE.PerspectiveCamera(24, w / h, 0.1, 100)
  camera.position.set(0, 13.2, 9.6)
  camera.lookAt(0, -0.1, 0.25)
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

const TOP = 0.42 // top of the slab
// destinations (x, z) near the four corners; RTL reading starts top-right
const DEST = [
  [2.15, -1.75],
  [-2.15, -1.7],
  [2.1, 1.75],
  [-2.1, 1.8],
]
// each route bends one way then the other; alternate the side so the four differ
const BEND = [0.42, -0.42, -0.42, 0.42]

function routeCurve(i) {
  const [x, z] = DEST[i]
  const end = new THREE.Vector3(x, 0, z)
  const dir = end.clone().normalize()
  const len = end.length()
  const perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(BEND[i] * 2.2)
  const start = dir.clone().multiplyScalar(1.02)
  const stop = end.clone().sub(dir.clone().multiplyScalar(0.36))
  // one smooth S: a cubic Bézier pulled to either side of the straight line
  const c1 = dir.clone().multiplyScalar(len * 0.42).add(perp)
  const c2 = dir.clone().multiplyScalar(len * 0.62).sub(perp)
  const y = TOP + 0.035
  return new THREE.CubicBezierCurve3(start.setY(y), c1.setY(y), c2.setY(y), stop.setY(y))
}

async function buildMap(s, lit) {
  const { add, scene } = s
  // slab: a gold base plate, the ceramic body, and the textured top
  add(rbox(6.5, 0.16, 5.5, 0.4), M.gold(), [0, 0.08, 0])
  add(rbox(6.36, 0.3, 5.36, 0.36), M.ceramicSide(), [0, 0.27, 0])
  const top = add(new THREE.PlaneGeometry(6.0, 5.0), M.ceramic(topTexture()), [0, TOP + 0.001, 0], [-Math.PI / 2, 0, 0])
  top.castShadow = false

  // routes and destinations
  const rest = M.goldSoft()
  for (let i = 0; i < DEST.length; i++) {
    const on = lit === i
    const curve = routeCurve(i)
    add(new THREE.TubeGeometry(curve, 200, on ? 0.065 : 0.036, 20, false), on ? M.goldLit() : rest)
    // a little gold dot trail beside the lit route
    const [x, z] = DEST[i]
    const pad = add(new THREE.CylinderGeometry(0.34, 0.37, 0.09, 64), on ? M.goldLit() : M.gold(), [x, TOP + 0.045, z])
    pad.receiveShadow = true
    add(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 64), M.burgundy(), [x, TOP + 0.06, z])
    if (on) {
      const halo = add(new THREE.TorusGeometry(0.52, 0.02, 12, 96), M.goldLit(), [x, TOP + 0.03, z], [Math.PI / 2, 0, 0])
      halo.castShadow = false
    }
  }

  // centre: a raised burgundy disc in a gold ring, the logo on it
  add(new THREE.CylinderGeometry(0.98, 1.04, 0.14, 96), M.gold(), [0, TOP + 0.07, 0])
  add(new THREE.CylinderGeometry(0.9, 0.9, 0.18, 96), M.burgundyDeep(), [0, TOP + 0.09, 0])
  const logoTex = await loadTexture('/public/brand/ez-monogram-light.webp')
  const aspect = logoTex.image.width / logoTex.image.height
  const lw = 1.25
  const logo = add(
    new THREE.PlaneGeometry(lw, lw / aspect),
    new THREE.MeshPhysicalMaterial({ map: logoTex, transparent: true, roughness: 0.25, metalness: 0.3, clearcoat: 1 }),
    [0, TOP + 0.185, 0.02],
    [-Math.PI / 2, 0, 0],
  )
  logo.castShadow = false

  // the navigator: an aluminium puck with a black glass face and a gold glow ring
  const nav = new THREE.Group()
  nav.position.set(0.15, TOP, 2.05)
  scene.add(nav)
  const prof = [
    [0, 0],
    [0.5, 0],
    [0.56, 0.03],
    [0.6, 0.1],
    [0.6, 0.2],
    [0.57, 0.25],
    [0, 0.25],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  add(new THREE.LatheGeometry(prof, 96), M.aluminium(), [0, 0, 0], [0, 0, 0], nav)
  const glowRing = new THREE.MeshPhysicalMaterial({ color: '#ffd08a', emissive: '#ffb648', emissiveIntensity: 1.6, roughness: 0.3 })
  const ring = add(new THREE.TorusGeometry(0.585, 0.018, 16, 128), glowRing, [0, 0.2, 0], [Math.PI / 2, 0, 0], nav)
  ring.castShadow = false
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 96), M.blackGlass(null), [0, 0.252, 0], [0, 0, 0], nav)
  const face = add(new THREE.CircleGeometry(0.49, 96), M.blackGlass(puckTexture()), [0, 0.264, 0], [-Math.PI / 2, 0, 0], nav)
  face.castShadow = false
  const light = new THREE.PointLight('#ffb648', 1.2, 2.2, 2)
  light.position.set(0, 0.35, 0)
  nav.add(light)
}

async function buildFlag(s) {
  const { add, scene } = s
  scene.children.filter((o) => o.material instanceof THREE.ShadowMaterial).forEach((o) => (o.visible = false))
  const g = new THREE.Group()
  scene.add(g)
  add(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 64), M.gold(), [0, 0.05, 0], [0, 0, 0], g)
  add(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 24), M.gold(), [0, 1.35, 0], [0, 0, 0], g)
  add(new THREE.SphereGeometry(0.085, 32, 16), M.gold(), [0, 2.68, 0], [0, 0, 0], g)
  // a clean geometric flag with one notch, slightly bent so it reads as 3D
  const sh = new THREE.Shape()
  sh.moveTo(0, 0)
  sh.lineTo(1.25, 0)
  sh.lineTo(0.95, -0.38)
  sh.lineTo(1.25, -0.76)
  sh.lineTo(0, -0.76)
  sh.closePath()
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 4 })
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) + Math.sin(pos.getX(i) * 2.2) * 0.09)
  geo.computeVertexNormals()
  add(geo, M.burgundy(), [0.04, 2.55, -0.02], [0, 0, 0], g)
  g.rotation.y = -0.5
  s.camera.position.set(0, 2.2, 7.6)
  s.camera.fov = 26
  s.camera.updateProjectionMatrix()
  s.camera.lookAt(0.35, 1.4, 0)
}

function project(s, v) {
  const p = v.clone().project(s.camera)
  return [Number(((p.x + 1) / 2).toFixed(4)), Number(((1 - p.y) / 2).toFixed(4))]
}

const SCENES = {
  base: { w: W, h: H, build: (s) => buildMap(s, -1) },
  'route-0': { w: W, h: H, build: (s) => buildMap(s, 0) },
  'route-1': { w: W, h: H, build: (s) => buildMap(s, 1) },
  'route-2': { w: W, h: H, build: (s) => buildMap(s, 2) },
  'route-3': { w: W, h: H, build: (s) => buildMap(s, 3) },
  flag: { w: 900, h: 1100, build: buildFlag },
}

window.SCENE_NAMES = Object.keys(SCENES)
window.renderScene = async (name) => {
  await document.fonts.load('800 200px Inter')
  const def = SCENES[name]
  const s = stage(def.w * 2, def.h * 2)
  await def.build(s)
  s.renderer.render(s.scene, s.camera)
  const url = s.renderer.domElement.toDataURL('image/png')
  let points = null
  if (name === 'base') {
    points = {
      dest: DEST.map(([x, z]) => project(s, new THREE.Vector3(x, TOP + 0.1, z))),
      centre: project(s, new THREE.Vector3(0, TOP + 0.18, 0)),
      navigator: project(s, new THREE.Vector3(0.15, TOP + 0.25, 2.05)),
    }
  }
  s.renderer.dispose()
  return { url, points }
}
window.READY = true
