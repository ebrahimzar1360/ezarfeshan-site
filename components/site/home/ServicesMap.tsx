'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { askAssistant } from '@/components/site/chat/events'
import { Icon } from '@/components/ui/Icon'
import rendered from '@/lib/content/services-map.json'

export type MapService = {
  slug: string
  title: string
  kind: string
  problem: string
  outputs: string[]
  button: string
}

type Assistant = { title: string; text: string; questions: string[]; askLabel: string }

// screen positions (0…1 of the picture) written by tools/render/services-map.mjs
const points = rendered as { version: string; dest: [number, number][]; centre: [number, number]; navigator: [number, number] }
const file = (name: string) => `/site-images/services-map-${points.version}-${name}.webp`
// the flag's base sits at this point of its own picture (800×1100 render)
const FLAG_ANCHOR = { x: 0.386, y: 0.91 }

/**
 * The homepage services as a map (1405/09): a rendered map slab with the logo
 * at its centre and four gold routes out to four destinations — one per
 * service, in no order (tools/render/services-map.js: a dark lacquered dial
 * with gold-engraved topography, inlaid routes, the logo in a medallion). It stays put while the
 * services pass beside it; the one crossing the middle of the screen lights its
 * route (a cross-fade between pre-rendered pictures) and a flag drops onto its
 * destination. Flags stay planted where the visitor has been.
 *
 * The AI puck on the map is the assistant: it, and the ready questions under
 * the list, open the site's chat widget with the question already asked
 * (askAssistant). The chat knows the services and recommends one.
 *
 * Only the first four services have a destination; a fifth would list without
 * one. Everything readable is in the text; the map is decorative.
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

  const mapped = services.slice(0, points.dest.length)
  const nav = points.navigator

  return (
    <div ref={rootRef} className="relative lg:grid lg:grid-cols-[1fr_1.45fr] lg:gap-10">
      {/* the map: first in the DOM so it sticks above the list on a phone */}
      <div className="sticky top-0 z-10 -mx-[clamp(1.25rem,5vw,4rem)] bg-bg px-[clamp(1.25rem,5vw,4rem)] pt-24 pb-2 lg:order-last lg:top-24 lg:mx-0 lg:self-start lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0">
        <div className="sm-stage relative mx-auto aspect-[16/13] w-full max-w-[calc(40svh*16/13)] lg:max-w-[min(100%,calc((100svh-8rem)*16/13))]">
          <Image src={file('base')} alt="" fill sizes="(min-width: 1024px) 40rem, 90vw" className="sm-img" priority={false} />
          {mapped.map((_, i) => (
            <Image
              key={i}
              src={file(`route-${i}`)}
              alt=""
              fill
              sizes="(min-width: 1024px) 40rem, 90vw"
              className={`sm-img sm-route ${i === active ? 'is-on' : ''}`}
            />
          ))}

          {mapped.map((s, i) => {
            const [x, y] = points.dest[i]!
            const shown = visited.has(i)
            return (
              <span
                key={s.slug}
                aria-hidden
                className={`sm-flag ${shown ? 'is-in' : ''} ${i === active ? 'is-active' : ''}`}
                style={
                  {
                    // physical, not logical: the render's x runs left to right in any direction
                    left: `${x * 100}%`,
                    top: `${y * 100}%`,
                    '--ax': `${-FLAG_ANCHOR.x * 100}%`,
                    '--ay': `${-FLAG_ANCHOR.y * 100}%`,
                  } as CSSProperties
                }
              >
                <Image src={file('flag')} alt="" width={800} height={1100} sizes="5rem" />
              </span>
            )
          })}

          <button
            type="button"
            onClick={() => askAssistant()}
            className="sm-nav"
            style={{ left: `${nav[0] * 100}%`, top: `${nav[1] * 100}%` }}
            aria-label={assistant.title || 'پرسیدن از دستیار هوشمند'}
          >
            <span className="sm-nav-tip">{assistant.title}</span>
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
