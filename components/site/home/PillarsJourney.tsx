'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { faNum } from '@/lib/format'
import { PILLAR_PHOTOS } from '@/lib/content/photos'

type Card = { kind: string; title: string; tag: string; text: string }
type Kind = keyof typeof PILLAR_PHOTOS

const kindOf = (k: string): Kind => (k in PILLAR_PHOTOS ? (k as Kind) : 'processes')

/**
 * The scroll journey of the pillars (1405/09). A sticky stage stands on the
 * end side — above the text on a phone — and the step crossing the middle of
 * the screen decides its picture: the owner's own 3D renders (gears under a
 * magnifying glass, a database under a shield, a robot with AI), placed via
 * PILLAR_PHOTOS. The picture for the step in view rises in, then floats; on a
 * desktop it tilts a few degrees toward the pointer. A stepper under the stage
 * names the steps and marks the current one.
 *
 * Plain images and CSS (.pi-* in globals.css): no three.js here. They replaced
 * a series of drawn and WebGL figures the owner did not like. Everything
 * readable is in the text; the pictures are decorative.
 */
export function PillarsJourney({ cards }: { cards: Card[] }) {
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const beats = [...root.querySelectorAll<HTMLElement>('[data-beat]')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.beat))
      },
      // a line below the middle: on a phone the top of the screen belongs to the stage
      { rootMargin: '-58% 0px -40% 0px' },
    )
    beats.forEach((b) => io.observe(b))
    return () => io.disconnect()
  }, [])

  // a small tilt toward the pointer, desktop only; the CSS eases it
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
        const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
        const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
        stage.style.setProperty('--px', x.toFixed(3))
        stage.style.setProperty('--py', y.toFixed(3))
      })
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={rootRef} className="relative lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      {/* stage: first in the DOM so it sticks above the text on a phone; the end column on a wide screen */}
      <div className="sticky top-0 z-10 -mx-[clamp(1.25rem,5vw,4rem)] bg-bg px-[clamp(1.25rem,5vw,4rem)] pt-24 pb-3 lg:order-last lg:top-28 lg:pt-0 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:self-start">
        <div className="flex h-[42svh] flex-col lg:h-[min(36rem,calc(100svh-9rem))]">
          <div ref={stageRef} className="pi-stage relative min-h-0 flex-1">
            <span aria-hidden className="pi-shadow" />
            {cards.map((c, i) => {
              const photo = PILLAR_PHOTOS[kindOf(c.kind)]
              return (
                <div key={i} aria-hidden className={`pi-item ${i === active ? 'is-on' : ''}`} style={{ '--i': i } as CSSProperties}>
                  <div className="pi-float">
                    <div className="pi-tilt">
                      <Image
                        src={photo.src}
                        alt=""
                        width={photo.width}
                        height={photo.height}
                        sizes="(min-width: 1024px) 34rem, 80vw"
                        className="pi-img"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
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
