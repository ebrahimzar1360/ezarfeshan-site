'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { askAssistant } from '@/components/site/chat/events'
import { Icon } from '@/components/ui/Icon'

export type MapService = {
  slug: string
  title: string
  problem: string
  button: string
}

/** how the picture moves: lift — the board tilts in 3D and the lid rises off
 *  it; camera — a camera flies over the board from the logo to each service */
export type MapMode = 'lift' | 'camera'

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

const pct = (v: number, of: number) => `${(v / of) * 100}%`

/**
 * The homepage services (1405/09) on the owner's photograph of a processor:
 * the logo on its lid (tools/photos/chip-logo.mjs), four glowing traces out to
 * four gold pads — one per service, in no order. While the services pass
 * beside it, the trace of the one in view carries a running pulse and its pad
 * breathes; the others dim. Everything is drawn over the photograph in its own
 * pixels, and moved in CSS 3D (.sm-* in globals.css):
 *
 *   lift    the board lies tilted in perspective and follows the pointer; when
 *           the section arrives the lid rises off the chip on a glowing core
 *   camera  the view starts close on the logo and flies, as the services pass,
 *           to the stretch of board between the chip and that service's pad
 *
 * "AI" is printed on one of the small black chips on the board; it opens the
 * site's chat widget (askAssistant). Readable text is only in the list.
 */
export function ServicesMap({ services, mode = 'lift' }: { services: MapService[]; mode?: MapMode }) {
  const [active, setActive] = useState(-1)
  const [arrived, setArrived] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const glowId = useId()

  // the service crossing the middle of the screen
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const beats = [...root.querySelectorAll<HTMLElement>('[data-beat]')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.beat))
      },
      { rootMargin: matchMedia('(min-width: 64rem)').matches ? '-55% 0px -43% 0px' : '-74% 0px -24% 0px' },
    )
    beats.forEach((b) => io.observe(b))
    const seen = new IntersectionObserver(([e]) => e?.isIntersecting && setArrived(true), { threshold: 0.35 })
    if (stageRef.current) seen.observe(stageRef.current)
    return () => {
      io.disconnect()
      seen.disconnect()
    }
  }, [])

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

  const mapped = services.slice(0, ROUTES.length)

  // camera mode: where the view looks (in % of the board) and how close
  let focus: CSSProperties = {}
  if (mode === 'camera') {
    const lid = [((LID.x + LID.w / 2) / VB.w) * 100, ((LID.y + LID.h / 2) / VB.h) * 100] as const
    const [fx, fy, s] =
      active < 0 || active >= mapped.length
        ? [lid[0], lid[1], 2.1]
        : (() => {
            const [px, py] = ROUTES[active]!.pad
            // between the chip and the pad, a little nearer the pad
            return [lid[0] * 0.4 + ((px / VB.w) * 100) * 0.6, lid[1] * 0.4 + ((py / VB.h) * 100) * 0.6, 1.75]
          })()
    // keep the view inside the photograph: at scale s the visible window is
    // 100/s wide, so its centre may not come nearer an edge than 50/s
    const clamp = (v: number) => Math.min(100 - 50 / s, Math.max(50 / s, v))
    focus = { '--fx': `${clamp(fx)}%`, '--fy': `${clamp(fy)}%`, '--fs': s } as CSSProperties
  }

  return (
    <div ref={rootRef} className="relative lg:grid lg:grid-cols-[1fr_1.5fr] lg:gap-12">
      {/* the picture: first in the DOM so it sticks above the list on a phone */}
      <div className="sticky top-0 z-10 -mx-[clamp(1.25rem,5vw,4rem)] bg-bg px-[clamp(1.25rem,5vw,4rem)] pt-24 pb-3 lg:order-last lg:top-28 lg:mx-0 lg:self-start lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0">
        <div
          ref={stageRef}
          data-mode={mode}
          data-arrived={arrived || undefined}
          className="sm-stage relative mx-auto aspect-[1586/992] w-full max-w-[calc(36svh*1586/992)] lg:max-w-none"
          style={focus}
        >
          <div className="sm-board">
            <Image src="/site-images/services-chip.webp" alt="" fill sizes="(min-width: 1024px) 46rem, 92vw" className="object-cover" />

            <svg viewBox={`0 0 ${VB.w} ${VB.h}`} aria-hidden className="absolute inset-0 size-full">
              <defs>
                <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="7" />
                </filter>
              </defs>
              {mapped.map((s, i) => {
                const [px, py] = ROUTES[i]!.pad
                return (
                  <g key={s.slug} className={`sm-trace ${i === active ? 'is-on' : active >= 0 ? 'is-off' : ''}`}>
                    {/* the photograph lights every trace; the ones not in view are dimmed */}
                    <path d={ROUTES[i]!.path} className="sm-trace-dim" filter={`url(#${glowId})`} />
                    <path d={ROUTES[i]!.path} className="sm-trace-glow" filter={`url(#${glowId})`} />
                    <path d={ROUTES[i]!.path} pathLength={1} className="sm-trace-pulse" />
                    <circle cx={px} cy={py} r="34" className="sm-pad-halo" />
                  </g>
                )
              })}
            </svg>

            {/* lift: a glowing core under the lid, and the lid itself as its own layer */}
            {mode === 'lift' && (
              <>
                <span
                  aria-hidden
                  className="sm-core"
                  style={{ left: pct(LID.x, VB.w), top: pct(LID.y, VB.h), width: pct(LID.w, VB.w), height: pct(LID.h, VB.h) }}
                />
                <span
                  aria-hidden
                  className="sm-lid"
                  style={
                    {
                      left: pct(LID.x, VB.w),
                      top: pct(LID.y, VB.h),
                      width: pct(LID.w, VB.w),
                      height: pct(LID.h, VB.h),
                      backgroundSize: `${(VB.w / LID.w) * 100}% ${(VB.h / LID.h) * 100}%`,
                      backgroundPosition: `${(LID.x / (VB.w - LID.w)) * 100}% ${(LID.y / (VB.h - LID.h)) * 100}%`,
                    } as CSSProperties
                  }
                />
              </>
            )}

            <button
              type="button"
              onClick={() => askAssistant()}
              className="sm-ai-chip"
              style={{ left: pct(AI_CHIP.x, VB.w), top: pct(AI_CHIP.y, VB.h), width: pct(AI_CHIP.w, VB.w), height: pct(AI_CHIP.h, VB.h) }}
              aria-label="پرسیدن از دستیار هوشمند"
            >
              <span aria-hidden>AI</span>
            </button>
          </div>
        </div>
      </div>

      <div>
        {services.map((s, i) => (
          <div key={s.slug} data-beat={i} className="flex min-h-[46svh] items-center py-8 lg:min-h-[58svh] lg:py-0">
            <article className={`sm-text w-full max-w-[30rem] ${i === active ? 'is-on' : ''}`}>
              <h3 className="font-display text-[clamp(1.6rem,1.2rem+1.3vw,2.2rem)] font-bold leading-snug">{s.title}</h3>
              {s.problem && <p className="mt-3 line-clamp-2 text-400 leading-relaxed text-text-muted">{s.problem}</p>}
              <Link
                href={`/services?service=${s.slug}`}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-5 text-300 font-bold text-paper no-underline transition-colors hover:bg-emerald hover:text-paper"
              >
                {s.button}
                <Icon name="arrow" />
              </Link>
            </article>
          </div>
        ))}
      </div>
    </div>
  )
}
