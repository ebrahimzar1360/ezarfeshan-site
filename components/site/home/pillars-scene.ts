import {
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type CanvasTexture,
  type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { playMorph } from '@/lib/sound'
import { makeResolver, quality, shadowTexture } from '../three/kit'

/**
 * The stage beside "از شفافیت تا هوشمندی" (1405/09 rework): one solid,
 * lacquered object per pillar, drawn from the same motifs as the drawn poster
 * (PillarIllustration), in the brand's burgundy and gold:
 *
 *   processes  a white sheet with a header, lines and a bar chart, and a gold
 *              magnifying glass held over it
 *   systems    three slabs stacked with air between them: cream, gold, burgundy
 *   ai         burgundy nodes on gold rods around a gold core, inside a ring
 *
 * The card in view decides the object: the old one sinks and shrinks away, the
 * new one rises and turns into place. Between changes it sways and floats, and
 * leans toward the pointer on a desktop. Replaces the particle cloud, which
 * read as generated. The loop stops off-screen and in background tabs; reduced
 * motion swaps objects without the flight and holds them still. Colours are
 * read from the theme tokens at runtime and re-read when the theme flips.
 */

export type PillarsOptions = {
  canvas: HTMLCanvasElement
  host: HTMLElement
  kinds: string[]
  still: boolean
  onReady: () => void
  onLost: () => void
}

const FOV = 26
const PITCH = [392, 494, 587, 659, 740, 880]

type Mats = {
  white: MeshPhysicalMaterial
  forest: MeshPhysicalMaterial
  emerald: MeshPhysicalMaterial
  gold: MeshPhysicalMaterial
  sand: MeshPhysicalMaterial
  line: MeshPhysicalMaterial
  glass: MeshPhysicalMaterial
}

const rbox = (w: number, h: number, d: number, r: number) =>
  new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2))

function mesh(geo: BufferGeometry, mat: Material, parent: Group, pos: [number, number, number] = [0, 0, 0]) {
  const m = new Mesh(geo, mat)
  m.position.set(...pos)
  parent.add(m)
  return m
}

const UP = new Vector3(0, 1, 0)
function rod(a: Vector3, b: Vector3, r: number, mat: Material, parent: Group) {
  const m = mesh(new CylinderGeometry(r, r, a.distanceTo(b), 12), mat, parent)
  m.position.copy(a).add(b).multiplyScalar(0.5)
  m.quaternion.copy(new Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize()))
  return m
}

/* ---- the three objects ------------------------------------------------ */

function processes(M: Mats) {
  const g = new Group()
  const sheet = new Group()
  sheet.rotation.set(-0.32, 0.18, 0.04)
  g.add(sheet)
  mesh(rbox(1.8, 2.35, 0.12, 0.09), M.white, sheet)
  mesh(rbox(0.9, 0.16, 0.06, 0.03), M.forest, sheet, [-0.28, 0.85, 0.08])
  mesh(rbox(1.3, 0.08, 0.04, 0.02), M.line, sheet, [-0.08, 0.55, 0.07])
  mesh(rbox(1.1, 0.08, 0.04, 0.02), M.line, sheet, [-0.18, 0.36, 0.07])
  ;[0.34, 0.6, 0.92].forEach((h, i) =>
    mesh(rbox(0.26, h, 0.22, 0.05), i === 2 ? M.gold : M.emerald, sheet, [-0.5 + i * 0.38, -0.95 + h / 2, 0.15]),
  )
  // the magnifying glass, held over the sheet's corner
  const lens = new Group()
  lens.position.set(0.62, -0.18, 0.62)
  lens.rotation.set(-0.1, -0.35, 0.5)
  mesh(new TorusGeometry(0.42, 0.07, 24, 72), M.gold, lens)
  const glass = mesh(new CylinderGeometry(0.38, 0.38, 0.03, 48), M.glass, lens)
  glass.rotation.x = Math.PI / 2
  mesh(new CylinderGeometry(0.075, 0.09, 0.75, 24), M.gold, lens, [0, -0.82, 0])
  g.add(lens)
  g.position.y = 0.1
  return g
}

function systems(M: Mats) {
  const g = new Group()
  const slabs: [Material, number][] = [
    [M.sand, -0.78],
    [M.gold, 0],
    [M.forest, 0.78],
  ]
  for (const [mat, y] of slabs) {
    const s = mesh(rbox(1.9, 0.34, 1.9, 0.1), mat, g, [0, y, 0])
    s.rotation.y = Math.PI / 4
  }
  // thin gold posts at the corners, holding the layers apart
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2 + Math.PI / 4
    const x = Math.cos(a) * 1.15
    const z = Math.sin(a) * 1.15
    rod(new Vector3(x, -0.95, z), new Vector3(x, 0.95, z), 0.028, M.gold, g)
  }
  g.rotation.x = 0.12
  return g
}

function ai(M: Mats) {
  const g = new Group()
  mesh(new SphereGeometry(0.42, 48, 32), M.gold, g)
  const nodes = [
    [1.15, 0.55, 0.2],
    [-1.05, 0.7, -0.25],
    [0.95, -0.7, -0.3],
    [-1.1, -0.55, 0.35],
    [0.1, 1.2, -0.4],
    [-0.15, -1.15, 0.2],
  ].map(([x, y, z]) => new Vector3(x, y, z))
  nodes.forEach((p, i) => {
    mesh(new SphereGeometry(i % 3 === 0 ? 0.24 : 0.19, 40, 24), i % 2 ? M.emerald : M.forest, g, [p.x, p.y, p.z])
    rod(new Vector3(), p, 0.03, M.gold, g)
  })
  // a few links between the outer nodes
  ;[
    [0, 4],
    [4, 1],
    [1, 3],
    [3, 5],
    [5, 2],
    [2, 0],
  ].forEach(([a, b]) => rod(nodes[a!]!, nodes[b!]!, 0.018, M.gold, g))
  const ring = mesh(new TorusGeometry(1.55, 0.022, 16, 128), M.gold, g)
  ring.rotation.set(Math.PI / 2.3, 0.2, 0)
  return g
}

const BUILDERS: Record<string, (m: Mats) => Group> = { processes, systems, ai }

/* ---- the scene ------------------------------------------------------- */

export function mountPillarsScene({ canvas, host, kinds, still, onReady, onLost }: PillarsOptions) {
  const q = quality()
  const coarse = matchMedia('(pointer: coarse)').matches

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: q.antialias, powerPreference: 'default' })
  renderer.setPixelRatio(q.dpr)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = envRT.texture
  scene.environmentIntensity = 0.85
  pmrem.dispose()
  const key = new DirectionalLight(0xffffff, 1.6)
  key.position.set(-4, 7, 6)
  const hemi = new HemisphereLight(0xffffff, 0xffffff, 0.35)
  scene.add(key, hemi)

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60)
  camera.position.set(0, 1.6, 10)
  camera.lookAt(0, 0, 0)

  const M: Mats = {
    white: new MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    forest: new MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
    emerald: new MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
    gold: new MeshPhysicalMaterial({ metalness: 1, roughness: 0.24, clearcoat: 0.4 }),
    sand: new MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.3 }),
    line: new MeshPhysicalMaterial({ roughness: 0.6 }),
    glass: new MeshPhysicalMaterial({ roughness: 0.05, transmission: 0.9, thickness: 0.2, ior: 1.4, transparent: true, opacity: 0.85 }),
  }

  const world = new Group()
  scene.add(world)
  const figure = new Group()
  world.add(figure)

  const objects = new Map<string, { group: Group; p: number }>()
  for (const k of new Set(kinds)) {
    const group = (BUILDERS[k] ?? processes)(M)
    group.visible = false
    figure.add(group)
    objects.set(k, { group, p: 0 })
  }
  const kindAt = (i: number) => kinds[Math.max(0, Math.min(i, kinds.length - 1))] ?? 'processes'
  let active = kindAt(0)
  objects.get(active)!.p = still ? 1 : 0

  /* a quiet plinth: a thin gold ring and a soft shadow */
  const floor = new Group()
  floor.position.y = -1.85
  const ringMat = new MeshBasicMaterial({ transparent: true, opacity: 0.55 })
  const ringA = new Mesh(new TorusGeometry(1.45, 0.008, 4, 128), ringMat)
  ringA.rotation.x = Math.PI / 2
  const shadowGeo = new PlaneGeometry(3.6, 3.6)
  shadowGeo.rotateX(-Math.PI / 2)
  const shadowMat = new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.3 })
  const shadow = new Mesh(shadowGeo, shadowMat)
  shadow.position.y = -0.02
  floor.add(shadow, ringA)
  world.add(floor)

  /* theme */
  const resolve = makeResolver(host)
  let shadowTex: CanvasTexture | null = null
  function applyTheme() {
    resolve('var(--color-paper)', M.white.color).lerp(new Color(1, 1, 1), 0.6)
    resolve('var(--color-forest)', M.forest.color)
    resolve('var(--color-emerald)', M.emerald.color)
    resolve('var(--color-gold)', M.gold.color)
    resolve('var(--color-sand)', M.sand.color)
    resolve('color-mix(in oklab, var(--color-ink) 22%, var(--color-paper))', M.line.color)
    M.glass.color.setRGB(1, 1, 1)
    resolve('var(--color-gold)', ringMat.color)
    shadowTex?.dispose()
    shadowTex = shadowTexture(resolve('var(--color-forest-deep)'), 0.4)
    shadowMat.map = shadowTex
    shadowMat.needsUpdate = true
  }
  applyTheme()

  /* input */
  const pointer = { x: 0, y: 0, at: 0 }
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    const r = canvas.getBoundingClientRect()
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
    pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1)
    pointer.at = performance.now()
  }

  /* frame */
  let time = 0
  let last = performance.now()
  let raf = 0
  let visible = false
  let ready = false
  const lean = { x: 0, y: 0 }

  function pose(dt: number) {
    time += dt
    // the leaving object goes quickly; the arriving one waits for it, then rises
    let leaving = false
    for (const [k, o] of objects) if (k !== active && o.p > 0.02) leaving = true
    for (const [k, o] of objects) {
      const target = k === active && !leaving ? 1 : 0
      if (still) o.p = k === active ? 1 : 0
      else o.p += (target - o.p) * (1 - Math.exp(-dt * (target ? 3.2 : 7)))
      const e = MathUtils.smootherstep(o.p, 0, 1)
      o.group.visible = o.p > 0.01
      o.group.scale.setScalar(0.55 + 0.45 * e)
      o.group.position.y = (1 - e) * -0.9
      o.group.rotation.y = (1 - e) * (k === active ? -1.4 : 1.4)
    }

    const live = !still && !coarse && performance.now() - pointer.at < 1500
    const k = 1 - Math.exp(-dt * 3)
    lean.x += ((live ? pointer.x * 0.5 : 0) - lean.x) * k
    lean.y += ((live ? -pointer.y * 0.18 : 0) - lean.y) * k
    figure.rotation.y = lean.x + (still ? 0 : Math.sin(time * 0.35) * 0.3)
    figure.rotation.x = lean.y
    figure.position.y = still ? 0 : Math.sin(time * 0.9) * 0.06
    floor.rotation.y = still ? 0 : time * 0.12
  }

  function render() {
    renderer.render(scene, camera)
    if (!ready) {
      ready = true
      onReady()
    }
  }

  function frame() {
    const ms = performance.now()
    const dt = MathUtils.clamp((ms - last) / 1000, 0, 0.05)
    last = ms
    pose(dt)
    render()
    raf = requestAnimationFrame(frame)
  }
  function start() {
    if (still || raf || !visible || document.hidden) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
  }

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // the objects need about 2 units each side and 2.1 up and down
    const half = camera.position.length() * Math.tan(MathUtils.degToRad(FOV / 2))
    world.scale.setScalar(Math.min(1, (half * camera.aspect) / 2.1, half / 2.2))
    if (still || !raf) {
      pose(0)
      render()
    }
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting
    if (visible) start()
    else stop()
  })
  io.observe(canvas)
  const onVisibility = () => (document.hidden ? stop() : start())
  document.addEventListener('visibilitychange', onVisibility)
  const rerender = () => {
    applyTheme()
    if (still || !raf) render()
  }
  const themeWatch = new MutationObserver(rerender)
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
  const scheme = matchMedia('(prefers-color-scheme: dark)')
  scheme.addEventListener('change', rerender)
  if (!still) window.addEventListener('pointermove', onPointer, { passive: true })

  let disposed = false
  function dispose() {
    if (disposed) return
    disposed = true
    stop()
    ro.disconnect()
    io.disconnect()
    themeWatch.disconnect()
    scheme.removeEventListener('change', rerender)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('pointermove', onPointer)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    scene.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose()
    })
    Object.values(M).forEach((m) => m.dispose())
    ringMat.dispose()
    shadowMat.dispose()
    shadowTex?.dispose()
    envRT.dispose()
    renderer.dispose()
  }
  function onContextLost(e: Event) {
    e.preventDefault()
    dispose()
    onLost()
  }
  canvas.addEventListener('webglcontextlost', onContextLost)

  resize()
  pose(0)
  render()

  return {
    /** the card now in view; its object rises in */
    setActive(i: number) {
      const k = kindAt(i)
      if (k === active) return
      active = k
      if (still) {
        pose(0)
        render()
      } else playMorph(PITCH[i % PITCH.length])
    },
    dispose,
  }
}

