'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { askAssistant } from '@/components/site/chat/events'
import { Icon } from '@/components/ui/Icon'

export type MapService = {
  slug: string
  title: string
  problem: string
  button: string
}

type Labels = { hint: string; ai: string; close: string }

/**
 * The services picture's own pixel space (services-chip.webp, 1586×992): each
 * route traced from the chip's edge out to its gold pad, measured from the
 * photograph's glowing traces. Corners in reading order for RTL — top-right,
 * top-left, bottom-right, bottom-left — but the services have no order; this
 * only decides which pad is whose.
 */
const VB = { w: 1586, h: 992 }
const ROUTES: { pad: [number, number]; path: string }[] = [
  { pad: [1505, 68], path: 'M1088 276 L1130 243 L1275 240 L1505 68' },
  { pad: [84, 70], path: 'M492 276 L445 242 L305 238 L84 70' },
  { pad: [1503, 902], path: 'M1084 670 L1140 716 L1250 718 L1503 902' },
  { pad: [85, 902], path: 'M495 668 L440 718 L318 722 L85 902' },
]
// the chip's gold lid, and the small black IC that carries "AI"
const LID = { x: 538, y: 222, w: 498, h: 450 }
const AI_CHIP = { x: 142, y: 338, w: 95, h: 75 }
const CYCLE_MS = 3200

const pct = (v: number, of: number) => `${(v / of) * 100}%`

type Spot = { x: number; y: number; w: number; h: number }

/**
 * The homepage services (1405/09): only the owner's chip photograph, no text
 * beside it. The board lies tilted in CSS 3D and follows the pointer; when the
 * section arrives the lid (with the logo) rises off a glowing core. Four
 * glowing traces run out to four gold pads — one per service, in no order.
 *
 * Until the visitor picks one, the traces take turns: a pulse runs along one,
 * its pad breathes, the others dim — so the pads read as something to press.
 * Hovering a pad shows the service's name; pressing a pad or its trace opens a
 * small card beside it (a sheet from the foot on a phone) with the title, two
 * lines and the request button. Outside click, Esc or the close button shut it.
 *
 * Pads are real buttons (with the service's name), positioned inside the 3D
 * board so they tilt with it; the name tip and the card are measured from
 * those buttons and drawn flat over the stage so their text stays straight.
 * "AI" is printed on a small black chip of the board and opens the assistant.
 */
export function ServicesMap({ services, labels }: { services: MapService[]; labels: Labels }) {
  const mapped = services.slice(0, ROUTES.length)
  const [open, setOpen] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [cycle, setCycle] = useState(0)
  const [touched, setTouched] = useState(false)
  const [arrived, setArrived] = useState(false)
  const [spot, setSpot] = useState<Spot | null>(null)
  const [tip, setTip] = useState<Spot | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const padRefs = useRef<(HTMLButtonElement | null)[]>([])
  const cardRef = useRef<HTMLDivElement>(null)
  const glowId = useId()
  const cardId = useId()

  const lit = open ?? hover ?? (touched ? null : cycle)

  // where a pad sits, after the board's 3D transform, relative to the root —
  // not the stage: its perspective would make it the containing block of the
  // phone's fixed sheet
  const measure = useCallback((i: number): Spot | null => {
    const root = rootRef.current
    const pad = padRefs.current[i]
    if (!root || !pad) return null
    const s = root.getBoundingClientRect()
    const p = pad.getBoundingClientRect()
    return { x: p.left + p.width / 2 - s.left, y: p.top + p.height / 2 - s.top, w: s.width, h: s.height }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const seen = new IntersectionObserver(([e]) => e?.isIntersecting && setArrived(true), { threshold: 0.35 })
    seen.observe(stage)
    return () => seen.disconnect()
  }, [])

  // the traces take turns until the visitor picks one
  useEffect(() => {
    if (touched || !arrived || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setCycle((c) => (c + 1) % mapped.length), CYCLE_MS)
    return () => clearInterval(t)
  }, [touched, arrived, mapped.length])

  // pointer lean, desktop only; the CSS eases it
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const r = stage.getBoundingClientRect()
        stage.style.setProperty('--px', Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)).toFixed(3))
        stage.style.setProperty('--py', Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)).toFixed(3))
      })
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  // keep the card beside its pad while the board eases and the page resizes
  useEffect(() => {
    if (open === null) return
    let frame = 0
    const follow = () => {
      setSpot(measure(open))
      frame = requestAnimationFrame(follow)
    }
    follow()
    return () => cancelAnimationFrame(frame)
  }, [open, measure])

  // close on Esc or a press outside the card and the pads
  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      padRefs.current[open]?.focus()
      setOpen(null)
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (cardRef.current?.contains(t)) return
      if (padRefs.current.some((p) => p?.contains(t))) return
      if ((t as Element).closest?.('[data-trace]')) return
      setOpen(null)
    }
    addEventListener('keydown', onKey)
    addEventListener('pointerdown', onDown)
    return () => {
      removeEventListener('keydown', onKey)
      removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const pick = (i: number) => {
    setTouched(true)
    setHover(null)
    setOpen((cur) => (cur === i ? null : i))
  }
  const enter = (i: number) => {
    if (matchMedia('(pointer: coarse)').matches) return
    setHover(i)
    setTip(measure(i))
  }
  const leave = () => {
    setHover(null)
    setTip(null)
  }

  const current = open !== null ? mapped[open] : null

  return (
    <div ref={rootRef} className="relative">
      <div
        ref={stageRef}
        data-arrived={arrived || undefined}
        className="sm-stage relative mx-auto aspect-[1586/992] w-full max-w-[min(100%,calc(64svh*1586/992))]"
      >
        <div className="sm-board">
          <Image src="/site-images/services-chip.webp" alt="" fill sizes="(min-width: 1024px) 70rem, 96vw" className="object-cover" />

          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} aria-hidden className="absolute inset-0 size-full">
            <defs>
              <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>
            {mapped.map((s, i) => {
              const [px, py] = ROUTES[i]!.pad
              return (
                <g key={s.slug} className={`sm-trace ${i === lit ? 'is-on' : lit !== null ? 'is-off' : ''}`}>
                  {/* the photograph lights every trace; the ones not lit are dimmed */}
                  <path d={ROUTES[i]!.path} className="sm-trace-dim" filter={`url(#${glowId})`} />
                  <path d={ROUTES[i]!.path} className="sm-trace-glow" filter={`url(#${glowId})`} />
                  <path d={ROUTES[i]!.path} pathLength={1} className="sm-trace-pulse" />
                  <circle cx={px} cy={py} r="34" className="sm-pad-halo" />
                  {/* a wide invisible stroke: the whole trace is pressable */}
                  <path
                    d={ROUTES[i]!.path}
                    data-trace
                    className="sm-trace-hit"
                    onClick={() => pick(i)}
                    onPointerEnter={() => enter(i)}
                    onPointerLeave={leave}
                  />
                </g>
              )
            })}
          </svg>

          <span
            aria-hidden
            className="sm-core"
            style={{ left: pct(LID.x, VB.w), top: pct(LID.y, VB.h), width: pct(LID.w, VB.w), height: pct(LID.h, VB.h) }}
          />
          <span
            aria-hidden
            className="sm-lid"
            style={{
              left: pct(LID.x, VB.w),
              top: pct(LID.y, VB.h),
              width: pct(LID.w, VB.w),
              height: pct(LID.h, VB.h),
              backgroundSize: `${(VB.w / LID.w) * 100}% ${(VB.h / LID.h) * 100}%`,
              backgroundPosition: `${(LID.x / (VB.w - LID.w)) * 100}% ${(LID.y / (VB.h - LID.h)) * 100}%`,
            }}
          />

          {mapped.map((s, i) => {
            const [px, py] = ROUTES[i]!.pad
            return (
              <button
                key={s.slug}
                ref={(el) => {
                  padRefs.current[i] = el
                }}
                type="button"
                className={`sm-pad ${i === lit ? 'is-on' : ''}`}
                style={{ left: pct(px, VB.w), top: pct(py, VB.h) }}
                aria-label={s.title}
                aria-expanded={open === i}
                aria-controls={open === i ? cardId : undefined}
                onClick={() => pick(i)}
                onPointerEnter={() => enter(i)}
                onPointerLeave={leave}
                onFocus={() => setTip(measure(i))}
                onBlur={() => setTip(null)}
              />
            )
          })}

          <button
            type="button"
            onClick={() => askAssistant()}
            className="sm-ai-chip"
            style={{ left: pct(AI_CHIP.x, VB.w), top: pct(AI_CHIP.y, VB.h), width: pct(AI_CHIP.w, VB.w), height: pct(AI_CHIP.h, VB.h) }}
            aria-label={labels.ai}
            title={labels.ai}
          >
            <span aria-hidden>AI</span>
          </button>
        </div>

      </div>

      {/* the name of the hovered service, flat over the tilted board */}
      {tip && hover !== null && open === null && (
        <span aria-hidden className="sm-tip" style={{ left: tip.x, top: tip.y }}>
          {mapped[hover]?.title}
        </span>
      )}

      {/* the card of the chosen service */}
      {current && spot && (
        <div
          ref={cardRef}
          id={cardId}
          role="dialog"
          aria-label={current.title}
          className="sm-card"
          data-side={spot.x > spot.w / 2 ? 'end' : 'start'}
          data-half={spot.y > spot.h / 2 ? 'low' : 'high'}
          style={{ '--cx': `${spot.x}px`, '--cy': `${spot.y}px` } as CSSProperties}
        >
          <button type="button" className="sm-card-close" onClick={() => setOpen(null)} aria-label={labels.close}>
            <Icon name="close" />
          </button>
          <h3 className="pe-8 text-500 font-extrabold leading-snug">{current.title}</h3>
          {current.problem && <p className="mt-2 line-clamp-3 text-300 leading-relaxed text-text-muted">{current.problem}</p>}
          <Link
            href={`/services?service=${current.slug}`}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-200 font-bold text-paper no-underline transition-colors hover:bg-emerald hover:text-paper"
          >
            {current.button}
            <Icon name="arrow" />
          </Link>
        </div>
      )}

      {labels.hint && <p className="sm-hint mt-4 text-center text-200 text-text-subtle">{labels.hint}</p>}
    </div>
  )
}
