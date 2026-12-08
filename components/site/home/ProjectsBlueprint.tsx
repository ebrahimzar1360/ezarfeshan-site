'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import type { Project } from '@/lib/content/projects'
import type { Shot } from '@/lib/content/project-shots'
import { faNum } from '@/lib/format'

export type BlueprintItem = {
  project: Project
  /** numbered marks on the first desktop shot, physical % of the picture */
  pins: readonly (readonly [number, number])[]
  /** a phone-only app: its marks sit one per phone instead */
  phonePinned: boolean
  /** where «جزئیات پروژه» goes */
  href: string
}

type Copy = {
  kicker: string
  title: string
  button: { label: string; href: string }
  progressLabel: string
  detailsLabel: string
  prevLabel: string
  nextLabel: string
}

const CYCLE_MS = 2800

/**
 * "پروژه‌های در حال توسعه" as a build plan (owner's pick, 1405/09, reworked
 * 1405/09/17 to sit at the page's width and look its part — the heading on the
 * page's own paper, the product-coloured board a rounded card at the
 * Container's width like the services picture): one tab per
 * project; the chosen one's plan on the reading side — status, name, one
 * line, its parts numbered — and its real screen beside it, in a browser
 * frame (with the app's phone in front when it has one) over a soft glow of
 * the product's own colour. Every project carries the same numbered marks on
 * its picture: on the desktop shot (project-shots PROJECT_PINS), or one per
 * phone for a phone-only app.
 *
 * The parts take turns lighting until the visitor points at one; pointing at
 * a part lights its mark and the other way round. Each project paints the
 * section in its product's colours (`[data-product]`, § BLUEPRINT). Progress
 * bars show only where the CMS states a number (projects.modules). Phones get
 * the essentials: picture, status, name and one overall bar.
 */
export function ProjectsBlueprint({ items, copy }: { items: BlueprintItem[]; copy: Copy }) {
  const [active, setActive] = useState(0)
  const id = useId()
  const current = items[active]!.project.slug

  const onKey = (e: React.KeyboardEvent) => {
    // RTL tab list: the next tab is to the left
    const step = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = (active + step + items.length) % items.length
    setActive(next)
    document.getElementById(`${id}-tab-${next}`)?.focus()
  }
  const go = (step: number) => setActive((a) => (a + step + items.length) % items.length)

  // phones: a horizontal swipe on the board turns the page (RTL: a swipe to the right brings the next)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    touch.current = t ? { x: t.clientX, y: t.clientY } : null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current
    const t = e.changedTouches[0]
    touch.current = null
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    go(dx > 0 ? 1 : -1)
  }

  return (
    <section className="py-16 md:py-24">
      <Container>
        <header className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-10" data-reveal>
          <div>
            <h2 className="text-700 font-extrabold md:text-800">{copy.title}</h2>
            <span aria-hidden className="mt-5 block h-1 w-14 rounded-full bg-gold" />
            {copy.kicker && <p className="mt-6 text-400 text-text-muted">{copy.kicker}</p>}
          </div>
          {copy.button.label && (
            <Button href={copy.button.href} variant="outline">
              {copy.button.label}
              <Icon name="arrow" />
            </Button>
          )}
        </header>

        {/* the product-coloured board, at the page's width like every other section */}
        <div className="pb tone-inverse relative overflow-hidden rounded-[1.75rem] px-5 py-7 md:px-10 md:py-10" data-product={current}>
          {items.map((it, i) => (
            <div key={it.project.slug} aria-hidden data-product={it.project.slug} className={`pb-ground ${i === active ? 'is-on' : ''}`} />
          ))}
          <div aria-hidden className="pb-grid" />

          <div className="relative" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {/* phones: the current project's name between previous / next, dots under it */}
            <div className="pb-pager md:hidden">
              <button type="button" className="pb-pager-btn" onClick={() => go(-1)} aria-label={copy.prevLabel}>
                <span aria-hidden>→</span>
              </button>
              <div className="min-w-0 text-center" aria-live="polite">
                <p className="truncate text-500 font-extrabold">{shortName(items[active]!.project.title)}</p>
                <span aria-hidden className="pb-dots">
                  {items.map((it, i) => (
                    <i key={it.project.slug} className={i === active ? 'is-on' : ''} />
                  ))}
                </span>
              </div>
              <button type="button" className="pb-pager-btn is-next" onClick={() => go(1)} aria-label={copy.nextLabel}>
                <span aria-hidden>←</span>
              </button>
            </div>

            <div role="tablist" aria-label={copy.title} className="pb-tabs max-md:hidden" onKeyDown={onKey}>
              {items.map((it, i) => (
                <button
                  key={it.project.slug}
                  id={`${id}-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls={`${id}-panel-${i}`}
                  tabIndex={i === active ? 0 : -1}
                  className="pb-tab"
                  onClick={() => setActive(i)}
                >
                  {shortName(it.project.title)}
                </button>
              ))}
            </div>

            <div className="grid">
              {items.map((it, i) => (
                <Panel
                  key={it.project.slug}
                  item={it}
                  copy={copy}
                  on={i === active}
                  id={`${id}-panel-${i}`}
                  labelledBy={`${id}-tab-${i}`}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

function Panel({ item, copy, on, id, labelledBy }: { item: BlueprintItem; copy: Copy; on: boolean; id: string; labelledBy: string }) {
  const { project: p, pins, phonePinned, href } = item
  const desktop = p.shots.find((s) => s.device === 'desktop')
  const phones = p.shots.filter((s) => s.device === 'phone')
  const stated = p.modules.filter((m) => m.progress > 0)
  const overall = stated.length ? Math.round(stated.reduce((a, m) => a + m.progress, 0) / stated.length) : 0
  const marks = phonePinned ? Math.min(phones.length, p.modules.length) : Math.min(pins.length, p.modules.length)

  // the part being pointed at; until the visitor points, the parts take turns
  const [lit, setLit] = useState(0)
  const [held, setHeld] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!on || held || marks < 2) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = rootRef.current
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting), { threshold: 0.3 })
    if (root) io.observe(root)
    const t = setInterval(() => visible && !document.hidden && setLit((n) => (n + 1) % marks), CYCLE_MS)
    return () => {
      clearInterval(t)
      io.disconnect()
    }
  }, [on, held, marks])
  useEffect(() => {
    if (!on) {
      setLit(0)
      setHeld(false)
    }
  }, [on])
  const point = (n: number) => {
    setHeld(true)
    setLit(n)
  }

  return (
    <div
      ref={rootRef}
      id={id}
      role="tabpanel"
      aria-labelledby={labelledBy}
      aria-hidden={!on}
      inert={!on}
      className={`pj-poster [grid-area:1/1] mt-8 grid items-center gap-8 md:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:gap-14 ${on ? 'is-on' : 'max-md:hidden'}`}
    >
      {/* the plan, on the reading side */}
      <div className="order-2 lg:order-1">
        {p.status && <p className="pb-status">{p.status}</p>}
        <h3 className="mt-4 text-600 font-extrabold leading-snug md:text-700">{p.title}</h3>
        {p.text && <p className="mt-3 hidden text-400 leading-loose text-text-muted md:block">{p.text}</p>}

        {p.modules.length > 0 && (
          <ol className="mt-7 hidden gap-2 md:grid" onPointerLeave={() => setHeld(false)}>
            {p.modules.map((m, n) => (
              <li
                key={n}
                className={`pb-mod ${n === lit && n < marks ? 'is-lit' : ''}`}
                onPointerEnter={() => point(n)}
                onFocus={() => point(n)}
                tabIndex={n < marks ? 0 : -1}
              >
                <i aria-hidden>{faNum(n + 1)}</i>
                <span>{m.label}</span>
                {m.progress > 0 && (
                  <>
                    <b>{faNum(m.progress)}٪</b>
                    <span className="pb-bar" role="progressbar" aria-label={m.label} aria-valuenow={m.progress} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ inlineSize: `${m.progress}%` }} />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ol>
        )}

        {overall > 0 && (
          <div className="mt-4 flex items-center gap-3 text-200 font-bold text-text-muted md:hidden">
            <span>{copy.progressLabel}</span>
            <span className="pb-bar flex-1" role="progressbar" aria-label={copy.progressLabel} aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ inlineSize: `${overall}%` }} />
            </span>
            <span>{faNum(overall)}٪</span>
          </div>
        )}

        {copy.detailsLabel && (
          <Link href={href} className="pb-cta mt-6 md:mt-8">
            {copy.detailsLabel}
            <span aria-hidden>←</span>
          </Link>
        )}
      </div>

      {/* the picture */}
      <div className="pb-stage order-1 lg:order-2">
        <span aria-hidden className="pb-glow" />
        {desktop ? (
          <>
            {/* wide screens: the browser window, the app's phone in front of its end */}
            <div className={`relative ${phones[0] ? 'hidden md:block md:pb-[9%]' : ''}`}>
              <div className={phones[0] ? 'md:w-[86%]' : ''}>
                <figure className="pb-window">
                  <div aria-hidden className="pb-window-bar">
                    <i />
                    <i />
                    <i />
                    <span />
                  </div>
                  <div className="relative">
                    <Image
                      src={desktop.src}
                      alt={desktop.alt}
                      width={desktop.width}
                      height={desktop.height}
                      sizes="(min-width: 1024px) 42rem, 92vw"
                      className="block h-auto w-full"
                    />
                    {pins.slice(0, marks).map(([x, y], n) => (
                      <Pin key={n} n={n} lit={n === lit} onPoint={point} style={{ left: `${x}%`, top: `${y}%` }} />
                    ))}
                  </div>
                </figure>
              </div>
              {phones[0] && <Phone shot={phones[0]} className="pb-phone-front hidden md:block" sizes="10rem" />}
            </div>
            {/* phones: the app's own phone screen */}
            {phones[0] && <Phone shot={phones[0]} className="mx-auto w-[46%] md:hidden" sizes="46vw" />}
          </>
        ) : phones.length > 0 ? (
          <div className="relative flex items-start justify-center gap-4 md:gap-6">
            {phones.slice(0, 3).map((s, n) => (
              <div key={s.src} className={`relative w-[46%] md:w-[30%] ${n === 1 ? 'md:mt-12' : ''} ${n === 2 ? 'hidden md:block' : ''}`}>
                <Phone shot={s} sizes="(min-width: 1024px) 13rem, 46vw" />
                {phonePinned && n < marks && <Pin n={n} lit={n === lit} onPoint={point} style={{ left: '50%', top: '-0.9rem' }} />}
              </div>
            ))}
          </div>
        ) : p.image ? (
          <Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(min-width: 1024px) 42rem, 92vw" className="pb-window" />
        ) : null}
      </div>
    </div>
  )
}

function Pin({ n, lit, onPoint, style }: { n: number; lit: boolean; onPoint: (n: number) => void; style: CSSProperties }) {
  return (
    <span aria-hidden className={`pb-pin hidden md:grid ${lit ? 'is-lit' : ''}`} style={style} onPointerEnter={() => onPoint(n)}>
      {faNum(n + 1)}
    </span>
  )
}

function Phone({ shot, className = '', sizes }: { shot: Shot; className?: string; sizes: string }) {
  return (
    <figure className={`pb-phone ${className}`}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="block h-auto w-full" />
    </figure>
  )
}

/** the tab shows the product's own name: the part before «|» or «—» in the CMS title */
function shortName(title: string) {
  return title.split(/[|—]/)[0]!.trim() || title
}
