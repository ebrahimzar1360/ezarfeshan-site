import {
  Color,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  Path,
  PointLight,
  Shape,
  Vector2,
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
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
  type BufferGeometry,
  type CanvasTexture,
  type Material,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { playMorph } from '@/lib/sound'
import { makeResolver, quality, shadowTexture } from '../three/kit'

/**
 * The stage beside "از شفافیت تا هوشمندی" (1405/09 rework): one solid,
 * lacquered object per pillar in the brand's burgundy and gold, after the
 * owner's reference images:
 *
 *   processes  three meshed gears, turning
 *   systems    a database stack of three discs, a gold shield with a check
 *   ai         a glass bulb on a gold screw base, a glowing gear turning
 *              inside it, a ring of nodes orbiting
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
  glow: MeshPhysicalMaterial
}

function mesh(geo: BufferGeometry, mat: Material, parent: Group, pos: [number, number, number] = [0, 0, 0]) {
  const m = new Mesh(geo, mat)
  m.position.set(...pos)
  parent.add(m)
  return m
}

/* ---- the three objects ------------------------------------------------
   Symbols after the owner's references (1405/09): gears for process, a
   database stack under a shield for system, a lit bulb with a gear inside for
   intelligence. Each group may carry `userData.tick(dt)` for its own motion. */

type Tick = (dt: number) => void

/** a gear: `teeth` trapezoid teeth around a ring with a hole, extruded with a bevel */
function gearGeometry(teeth: number, rOut: number, rIn: number, hole: number, depth: number) {
  const shape = new Shape()
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const pts: [number, number][] = [
      [rIn, a],
      [rOut, a + step * 0.18],
      [rOut, a + step * 0.48],
      [rIn, a + step * 0.66],
    ]
    pts.forEach(([r, t], j) => {
      const x = Math.cos(t) * r
      const y = Math.sin(t) * r
      if (i === 0 && j === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })
  }
  shape.closePath()
  const h = new Path()
  h.absarc(0, 0, hole, 0, Math.PI * 2, true)
  shape.holes.push(h)
  const geo = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 })
  geo.center()
  return geo
}

function processes(M: Mats) {
  const g = new Group()
  // three meshed gears; speeds in inverse ratio to their teeth, turning in turn
  const specs: { teeth: number; r: number; mat: Material; pos: [number, number, number]; dir: number }[] = [
    { teeth: 14, r: 1.05, mat: M.forest, pos: [-0.35, -0.15, 0], dir: 1 },
    { teeth: 10, r: 0.75, mat: M.gold, pos: [1.16, 0.62, 0.05], dir: -1 },
    { teeth: 8, r: 0.6, mat: M.emerald, pos: [0.45, -1.32, 0.1], dir: -1 },
  ]
  const gears = specs.map((sp) => {
    const m = mesh(gearGeometry(sp.teeth, sp.r, sp.r * 0.8, sp.r * 0.28, 0.32), sp.mat, g, sp.pos)
    // a gold hub in each
    const hub = mesh(new CylinderGeometry(sp.r * 0.3, sp.r * 0.3, 0.46, 32), M.gold, g, sp.pos)
    hub.rotation.x = Math.PI / 2
    return { m, speed: (sp.dir * 0.5 * 14) / sp.teeth }
  })
  gears[1]!.m.rotation.z = 0.16
  gears[2]!.m.rotation.z = 0.2
  g.rotation.set(-0.25, 0.35, 0)
  g.userData.tick = ((dt) => gears.forEach((x) => (x.m.rotation.z += x.speed * dt))) as Tick
  return g
}

/** a heraldic shield outline, centred on the origin */
function shieldShape(w: number, h: number) {
  const s = new Shape()
  s.moveTo(0, h / 2)
  s.bezierCurveTo(w * 0.25, h * 0.42, w * 0.45, h * 0.46, w / 2, h * 0.4)
  s.lineTo(w / 2, -h * 0.02)
  s.bezierCurveTo(w / 2, -h * 0.28, w * 0.22, -h * 0.42, 0, -h / 2)
  s.bezierCurveTo(-w * 0.22, -h * 0.42, -w / 2, -h * 0.28, -w / 2, -h * 0.02)
  s.lineTo(-w / 2, h * 0.4)
  s.bezierCurveTo(-w * 0.45, h * 0.46, -w * 0.25, h * 0.42, 0, h / 2)
  return s
}

function checkShape(size: number, t: number) {
  const s = new Shape()
  const p: [number, number][] = [
    [-0.5, 0.02],
    [-0.16, -0.32],
    [0.52, 0.36],
  ]
  const k = size
  // a thick polyline, drawn as an outline
  s.moveTo(p[0]![0] * k - t * 0.7, p[0]![1] * k + t * 0.7)
  s.lineTo(p[1]![0] * k, p[1]![1] * k + t * 1.0)
  s.lineTo(p[2]![0] * k - t * 0.7, p[2]![1] * k + t * 0.7)
  s.lineTo(p[2]![0] * k + t * 0.7, p[2]![1] * k - t * 0.7)
  s.lineTo(p[1]![0] * k, p[1]![1] * k - t * 1.0)
  s.lineTo(p[0]![0] * k + t * 0.7, p[0]![1] * k - t * 0.7)
  s.closePath()
  return s
}

function systems(M: Mats) {
  const g = new Group()
  // a database stack: three rounded discs with gold bands between
  const disc = () => {
    const pts = [
      [0, -0.27],
      [0.95, -0.27],
      [1.05, -0.2],
      [1.05, 0.2],
      [0.95, 0.27],
      [0, 0.27],
    ].map(([x, y]) => new Vector2(x, y))
    return new LatheGeometry(pts, 72)
  }
  const stack = new Group()
  ;[-0.68, 0, 0.68].forEach((y, i) => {
    mesh(disc(), i === 1 ? M.emerald : M.forest, stack, [0, y, 0])
    // a row of little gold lights on the front of each disc
    for (let k = 0; k < 3; k++) mesh(new SphereGeometry(0.055, 16, 12), M.gold, stack, [0.42 + k * 0.17, y, 0.93 - k * 0.07])
  })
  ;[-0.34, 0.34].forEach((y) => {
    const band = mesh(new TorusGeometry(1.0, 0.035, 12, 96), M.gold, stack, [0, y, 0])
    band.rotation.x = Math.PI / 2
  })
  stack.position.set(-0.45, -0.1, -0.3)
  g.add(stack)
  // the shield with its check, standing in front
  const shield = new Group()
  const body = mesh(
    new ExtrudeGeometry(shieldShape(1.15, 1.4), { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 32 }),
    M.gold,
    shield,
  )
  body.geometry.center()
  const inner = mesh(new ExtrudeGeometry(shieldShape(0.92, 1.14), { depth: 0.1, bevelEnabled: false, curveSegments: 32 }), M.forest, shield, [0, 0, 0.12])
  inner.geometry.center()
  const tick = mesh(
    new ExtrudeGeometry(checkShape(0.62, 0.09), { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }),
    M.gold,
    shield,
    [0.02, 0.02, 0.2],
  )
  tick.geometry.center()
  shield.position.set(0.95, -0.25, 0.75)
  shield.rotation.y = -0.35
  g.add(shield)
  g.rotation.x = 0.12
  let t = 0
  g.userData.tick = ((dt) => {
    t += dt
    shield.position.y = -0.25 + Math.sin(t * 1.4) * 0.07
    shield.rotation.y = -0.35 + Math.sin(t * 0.8) * 0.12
  }) as Tick
  return g
}

function ai(M: Mats) {
  const g = new Group()
  // the bulb: a glass lathe, a gold screw base in rings, a burgundy tip
  const profile = [
    [0.36, -0.55],
    [0.42, -0.35],
    [0.62, -0.05],
    [0.86, 0.35],
    [0.92, 0.7],
    [0.84, 1.05],
    [0.62, 1.3],
    [0.32, 1.44],
    [0.0, 1.48],
  ].map(([x, y]) => new Vector2(x, y))
  mesh(new LatheGeometry(profile, 64), M.glass, g)
  for (let i = 0; i < 4; i++) {
    const ring = mesh(new TorusGeometry(0.37, 0.06, 16, 64), M.gold, g, [0, -0.62 - i * 0.13, 0])
    ring.rotation.x = Math.PI / 2
  }
  mesh(new CylinderGeometry(0.36, 0.36, 0.5, 48), M.gold, g, [0, -0.81, 0])
  mesh(new SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.forest, g, [0, -1.06, 0])
  // the gear that thinks, glowing inside
  const core = mesh(gearGeometry(10, 0.42, 0.33, 0.12, 0.12), M.glow, g, [0, 0.62, 0])
  const glow = new PointLight(0xffd9a0, 2.2, 3.2, 1.6)
  glow.position.set(0, 0.62, 0.2)
  g.add(glow)
  // a ring of burgundy nodes orbiting the bulb
  const orbit = new Group()
  orbit.position.y = 0.45
  orbit.rotation.set(0.5, 0, 0.25)
  const ring = mesh(new TorusGeometry(1.45, 0.014, 12, 128), M.gold, orbit)
  ring.rotation.x = Math.PI / 2
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    mesh(new SphereGeometry(i % 2 ? 0.1 : 0.13, 24, 16), i % 2 ? M.gold : M.forest, orbit, [Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45])
  }
  g.add(orbit)
  g.userData.tick = ((dt) => {
    core.rotation.y += dt * 0.9
    orbit.rotation.y += dt * 0.35
  }) as Tick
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
    glass: new MeshPhysicalMaterial({ roughness: 0.04, transmission: 1, thickness: 0.35, ior: 1.45, transparent: true, opacity: 0.9, side: DoubleSide }),
    glow: new MeshPhysicalMaterial({ metalness: 0.6, roughness: 0.3, emissiveIntensity: 0.9 }),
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
    resolve('var(--color-gold)', M.glow.color)
    resolve('var(--color-gold)', M.glow.emissive)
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
      if (!still && o.group.visible) (o.group.userData.tick as Tick | undefined)?.(dt)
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

