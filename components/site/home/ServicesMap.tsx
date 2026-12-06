'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { askAssistant } from '@/components/site/chat/events'
import { Icon } from '@/components/ui/Icon'

export type MapService = {
  slug: string
  title: string
  kind: string
  problem: string
  outputs: string[]
  button: string
}

type Assistant = { title: string; text: string; questions: string[]; askLabel: string }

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
// the flag's base sits at this point of its own picture (800×1100)
const FLAG_ANCHOR = { x: 0.386, y: 0.91 }

/**
 * The homepage services (1405/09): the owner's photograph of a processor on a
 * circuit board with the logo on its lid (tools/photos/chip-logo.mjs), four
 * glowing traces out to four gold pads — one per service, in no order. The
 * picture stays put while the services pass beside it; for the one crossing
 * the middle of the screen a bright pulse runs along its trace (SVG over the
 * photograph, drawn in the picture's own pixels) and a flag drops onto its pad.
 * Flags stay planted where the visitor has been.
 *
 * The AI button on the picture and the ready questions under the list open the
 * site's chat widget with the question asked (askAssistant); the chat knows
 * the services and recommends one. Only the first four services get a pad.
 * Everything readable is in the text; the picture is decorative.
 */
export function ServicesMap({ services, assistant }: { services: MapService[]; assistant: Assistant }) {
  const [active, setActive] = useState(0)
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]))
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const beats = [...root.querySelectorAll<HTMLElement>('[data-beat]')]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const i = Number((e.target as HTMLElement).dataset.beat)
          setActive(i)
          setVisited((v) => (v.has(i) ? v : new Set(v).add(i)))
        }
      },
      // on a phone the map holds the top half, so the line sits lower
      { rootMargin: matchMedia('(min-width: 64rem)').matches ? '-55% 0px -43% 0px' : '-74% 0px -24% 0px' },
    )
    beats.forEach((b) => io.observe(b))
    return () => io.disconnect()
  }, [])

  const mapped = services.slice(0, ROUTES.length)
  const glowId = useId()

  return (
    <div ref={rootRef} className="relative lg:grid lg:grid-cols-[1fr_1.45fr] lg:gap-10">
      {/* the map: first in the DOM so it sticks above the list on a phone */}
      <div className="sticky top-0 z-10 -mx-[clamp(1.25rem,5vw,4rem)] bg-bg px-[clamp(1.25rem,5vw,4rem)] pt-24 pb-2 lg:order-last lg:top-24 lg:mx-0 lg:self-start lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0">
        <div className="sm-stage relative mx-auto mt-[5%] aspect-[1586/992] w-full max-w-[calc(36svh*1586/992)] lg:max-w-none">
          <Image
            src="/site-images/services-chip.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 44rem, 92vw"
            className="rounded-[1.4rem] object-cover"
          />
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} aria-hidden className="absolute inset-0 size-full overflow-visible">
            <defs>
              <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>
            {mapped.map((s, i) => {
              const on = i === active
              const [px, py] = ROUTES[i]!.pad
              return (
                <g key={s.slug} className={`sm-trace ${on ? 'is-on' : ''}`}>
                  {/* the photograph lights every trace; the ones not in view are dimmed */}
                  <path d={ROUTES[i]!.path} className="sm-trace-dim" filter={`url(#${glowId})`} />
                  <path d={ROUTES[i]!.path} className="sm-trace-glow" filter={`url(#${glowId})`} />
                  <path d={ROUTES[i]!.path} pathLength={1} className="sm-trace-pulse" />
                  <circle cx={px} cy={py} r="34" className="sm-pad-halo" />
                </g>
              )
            })}
          </svg>

          {mapped.map((s, i) => {
            const [px, py] = ROUTES[i]!.pad
            return (
              <span
                key={s.slug}
                aria-hidden
                className={`sm-flag ${visited.has(i) ? 'is-in' : ''} ${i === active ? 'is-active' : ''}`}
                style={
                  {
                    // physical, not logical: the picture's x runs left to right in any direction
                    left: `${(px / VB.w) * 100}%`,
                    top: `${(py / VB.h) * 100}%`,
                    '--ax': `${-FLAG_ANCHOR.x * 100}%`,
                    '--ay': `${-FLAG_ANCHOR.y * 100}%`,
                  } as CSSProperties
                }
              >
                <Image src="/site-images/services-chip-flag.webp" alt="" width={800} height={1100} sizes="4rem" />
              </span>
            )
          })}

          <button type="button" onClick={() => askAssistant()} className="sm-nav">
            <span className="sm-nav-ai" aria-hidden>
              AI
            </span>
            {assistant.title || 'از دستیار هوشمند بپرسید'}
          </button>
        </div>
      </div>

      <div>
        {services.map((s, i) => (
          <div key={s.slug} data-beat={i} className="flex min-h-[50svh] items-center py-8 lg:min-h-[62svh] lg:py-0">
            <article className={`sm-text w-full max-w-[34rem] ${i === active ? 'is-on' : ''}`}>
              {s.kind && <p className="text-300 font-bold text-link">{s.kind}</p>}
              <h3 className="mt-2 font-display text-[clamp(1.75rem,1.3rem+1.4vw,2.4rem)] font-bold leading-snug">{s.title}</h3>
              {s.problem && <p className="mt-4 text-400 leading-relaxed text-text-muted">{s.problem}</p>}
              {s.outputs.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.outputs.slice(0, 3).map((o) => (
                    <li key={o} className="rounded-full bg-bg-band px-3.5 py-1.5 text-200 text-text">
                      {o}
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href={`/services?service=${s.slug}`}
                className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-forest px-6 text-300 font-bold text-paper no-underline transition-colors hover:bg-emerald hover:text-paper"
              >
                {s.button}
                <Icon name="arrow" />
              </Link>
            </article>
          </div>
        ))}

        {/* the assistant: ready questions go straight to the chat */}
        <div className="tone-inverse sm-ask my-10 rounded-3xl bg-forest p-6 md:p-8">
          <span className="sm-ai" aria-hidden>
            AI
          </span>
          {assistant.title && <h3 className="mt-4 text-600 font-extrabold">{assistant.title}</h3>}
          {assistant.text && <p className="mt-2 text-300 leading-relaxed text-text-muted">{assistant.text}</p>}
          <div className="mt-5 flex flex-col gap-2">
            {assistant.questions.map((q) => (
              <button key={q} type="button" onClick={() => askAssistant(q)} className="sm-q">
                <span>{q}</span>
                <Icon name="arrow" />
              </button>
            ))}
          </div>
          {assistant.askLabel && (
            <button type="button" onClick={() => askAssistant()} className="sm-own mt-4">
              {assistant.askLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
