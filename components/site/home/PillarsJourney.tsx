'use client'

import { useEffect, useRef, useState } from 'react'
import { faNum } from '@/lib/format'
import { PillarsBoard, type BoardState } from './PillarsBoard'

type Card = { kind: string; title: string; tag: string; text: string }

const KINDS: BoardState[] = ['processes', 'systems', 'ai']
const kindOf = (k: string): BoardState => (KINDS.includes(k as BoardState) ? (k as BoardState) : 'processes')

/**
 * The scroll journey of the pillars (1405/09 rework). A sticky, framed board
 * (PillarsBoard) sits on the end side — above the text on a phone — and the
 * step crossing the middle of the screen decides its state: scattered sheets,
 * then a clean grid, then a lit network. A stepper under the board names the
 * three steps and marks the current one.
 *
 * Replaces the particle cloud (pillars-scene.ts), which read as generated, and
 * the small floating cards with screens of empty space between them. No
 * three.js here any more; everything readable is in the text.
 */
export function PillarsJourney({ cards }: { cards: Card[] }) {
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)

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

  const state = kindOf(cards[active]?.kind ?? 'processes')

  return (
    <div ref={rootRef} className="relative lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      {/* board: first in the DOM so it sticks above the text on a phone; the end column on a wide screen */}
      <div className="sticky top-0 z-10 -mx-[clamp(1.25rem,5vw,4rem)] bg-bg px-[clamp(1.25rem,5vw,4rem)] pt-24 pb-3 lg:order-last lg:top-28 lg:pt-0 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:self-start">
        <div className="pb-frame bp-grid card-v3 flex h-[36svh] flex-col p-3 lg:h-[min(34rem,calc(100svh-9rem))] lg:p-6">
          <div className="min-h-0 flex-1">
            <PillarsBoard state={state} />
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
