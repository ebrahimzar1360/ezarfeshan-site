'use client'

import { useEffect, useRef, useState } from 'react'
import { faNum } from '@/lib/format'
import { reducedMotion, shouldSkip3d, webglAvailable, whenNear } from '../three/gate'
import { PillarIllustration, type Kind } from './PillarIllustration'

type Card = { kind: string; title: string; tag: string; text: string }

const KINDS: Kind[] = ['processes', 'systems', 'ai']
const kindOf = (k: string): Kind => (KINDS.includes(k as Kind) ? (k as Kind) : 'processes')

/**
 * The scroll journey of the pillars (1405/09 rework). A sticky, framed stage
 * sits on the end side — above the text on a phone — and the step crossing
 * the middle of the screen decides what it shows: a solid 3D object per
 * pillar (pillars-scene.ts: a sheet under a magnifying glass, stacked slabs, a
 * node network), which rises in as its step arrives. A stepper under the stage
 * names the three steps and marks the current one.
 *
 * The drawn PillarIllustration is the poster until the scene draws, and the
 * whole picture without WebGL. Everything readable is in the text.
 */
export function PillarsJourney({ cards }: { cards: Card[] }) {
  const [active, setActive] = useState(0)
  const [live, setLive] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<{ setActive: (i: number) => void; dispose: () => void } | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const beats = [...root.querySelectorAll<HTMLElement>('[data-beat]')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.beat))
      },
      // a line below the middle: on a phone the top of the screen belongs to the board
      { rootMargin: '-58% 0px -40% 0px' },
    )
    beats.forEach((b) => io.observe(b))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    sceneRef.current?.setActive(active)
  }, [active])

  // the 3D stage, loaded only when near and idle
  useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root || shouldSkip3d() || !webglAvailable()) return
    let cancelled = false
    const cancelNear = whenNear(root, () => {
      import('./pillars-scene')
        .then(({ mountPillarsScene }) => {
          if (cancelled) return
          sceneRef.current = mountPillarsScene({
            canvas,
            host: root,
            kinds: cards.map((c) => kindOf(c.kind)),
            still: reducedMotion(),
            onReady: () => setLive(true),
            onLost: () => {
              sceneRef.current = null
              setLive(false)
            },
          })
        })
        .catch(() => {
          // the drawn illustrations stay; they are the complete fallback
        })
    })
    return () => {
      cancelled = true
      cancelNear()
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [cards])

  return (
    <div ref={rootRef} className="relative lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-16" data-live={live || undefined}>
      {/* board: first in the DOM so it sticks above the text on a phone; the end column on a wide screen */}
      <div className="sticky top-0 z-10 -mx-[clamp(1.25rem,5vw,4rem)] bg-bg px-[clamp(1.25rem,5vw,4rem)] pt-24 pb-3 lg:order-last lg:top-28 lg:pt-0 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:self-start">
        <div className="pb-frame bp-grid card-v3 flex h-[36svh] flex-col p-3 lg:h-[min(34rem,calc(100svh-9rem))] lg:p-6">
          <div className="relative min-h-0 flex-1">
            {cards.map((c, i) => (
              <div
                key={i}
                aria-hidden
                className={`pj-poster absolute inset-0 grid place-items-center ${i === active ? 'is-on' : ''}`}
              >
                <PillarIllustration kind={kindOf(c.kind)} className="h-4/5 w-auto max-w-full" />
              </div>
            ))}
            <canvas ref={canvasRef} aria-hidden className="pj-canvas absolute inset-0 size-full" />
          </div>
          <ol aria-hidden className="mt-3 grid grid-cols-3 gap-2 lg:mt-5">
            {cards.map((c, i) => (
              <li key={i} className={`pb-step ${i === active ? 'is-on' : ''} ${i < active ? 'is-done' : ''}`}>
                <span className="pb-step-bar" />
                <span className="truncate">{c.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div>
        {cards.map((c, i) => (
          <div
            key={i}
            data-beat={i}
            className="flex min-h-[46svh] items-center py-10 lg:min-h-[min(34rem,calc(100svh-9rem))] lg:py-0"
          >
            <article className={`pb-text max-w-[32rem] ${i === active ? 'is-on' : ''}`}>
              <div className="flex items-baseline gap-4">
                <span aria-hidden className="pb-num">
                  {faNum(i + 1).padStart(2, '۰')}
                </span>
                {c.tag && <span className="text-300 font-bold text-link">{c.tag}</span>}
              </div>
              <h3 className="mt-3 font-display text-[clamp(1.9rem,1.4rem+1.6vw,2.6rem)] font-bold leading-snug">{c.title}</h3>
              {c.text && <p className="mt-4 text-500 leading-relaxed text-text-muted">{c.text}</p>}
            </article>
          </div>
        ))}
      </div>
    </div>
  )
}
