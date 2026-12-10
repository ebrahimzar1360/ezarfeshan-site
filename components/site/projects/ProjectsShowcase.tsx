'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Shot } from '@/lib/content/project-shots'
import { faNum } from '@/lib/format'
import { PhoneFrame } from '../ShotFrames'

export type ShowcaseItem = {
  slug: string
  name: string
  tagline: string
  status: string
  /** the main screen: one desktop shot, or up to three phones */
  shots: readonly Shot[]
  phone?: Shot
}

/**
 * /projects on a laptop or larger (owner, 1405/09/19: the pictures are what
 * matters). One screen holds still while the visitor scrolls; each product
 * in turn rises into the large browser window, the ground turns to its
 * palette ([data-product], § BLUEPRINT), and the numbered list beside it
 * marks where you are — pressing a name scrolls there. The name, line and a
 * link to the product's page change with it. The track is one screen tall
 * per product, so the scroll itself is the timeline; reduced motion keeps
 * the swap and drops the movement.
 */
export function ProjectsShowcase({
  items,
  title,
  openLabel,
}: {
  items: readonly ShowcaseItem[]
  title: string
  openLabel: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const n = items.length

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const el = track.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const span = r.height - innerHeight
      const progress = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
      setAt(Math.min(n - 1, Math.floor(progress * n)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [n])

  const go = useCallback(
    (i: number) => {
      const el = track.current
      if (!el) return
      const top = el.getBoundingClientRect().top + scrollY
      const span = el.offsetHeight - innerHeight
      // the middle of that product's stretch of the track
      const y = top + ((i + 0.5) / n) * span
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
      scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' })
    },
    [n],
  )

  const cur = items[at]!

  return (
    <div ref={track} className="psc-track" style={{ height: `${n * 100}svh` }}>
      <div className="psc-stage" data-product={cur.slug}>
        {items.map((p, i) => (
          <div key={p.slug} aria-hidden data-product={p.slug} className={`pb-ground ${i === at ? 'is-on' : ''}`} />
        ))}
        <div aria-hidden className="pb-grid" />

        <div className="psc-main">
          <div className="psc-copy">
            <h1 className="psc-title">{title}</h1>
            <ol className="psc-list">
              {items.map((p, i) => (
                <li key={p.slug}>
                  <button type="button" aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
                    <span className="psc-num">{faNum(i + 1).padStart(2, '۰')}</span>
                    {p.name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="psc-now" aria-live="polite">
              <p key={cur.slug} className="psc-name">
                {cur.name}
              </p>
              {cur.tagline && <p className="psc-tag">{cur.tagline}</p>}
              <Link href={`/projects/${cur.slug}`} className="pjd-btn">
                {openLabel}
                <span aria-hidden>←</span>
              </Link>
            </div>
            <div aria-hidden className="psc-progress">
              <span style={{ transform: `scaleX(${(at + 1) / n})` }} />
            </div>
          </div>

          <div className="psc-vis">
            {items.map((p, i) => {
              const phones = p.shots[0]?.device === 'phone'
              const state = i === at ? 'is-on' : i < at ? 'is-past' : 'is-next'
              return (
                <Link
                  key={p.slug}
                  href={`/projects/${p.slug}`}
                  tabIndex={i === at ? 0 : -1}
                  aria-hidden={i !== at}
                  aria-label={p.name}
                  className={`psc-slide ${state}`}
                >
                  {phones ? (
                    <div className="psc-phones">
                      {(p.shots.length >= 3 ? [p.shots[1]!, p.shots[0]!, p.shots[2]!] : p.shots).map((s) => (
                        <PhoneFrame
                          key={s.src}
                          shot={s}
                          sizes="16rem"
                          className={s === p.shots[0] ? 'psc-phone-mid' : 'psc-phone-side'}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className={`psc-frame ${p.phone ? 'has-phone' : ''}`}>
                      <figure className="sf-browser pjd-browser">
                        <div aria-hidden className="sf-bar">
                          <i />
                          <i />
                          <i />
                          <span />
                        </div>
                        <Image
                          src={p.shots[0]!.src}
                          alt={p.shots[0]!.alt}
                          width={p.shots[0]!.width}
                          height={p.shots[0]!.height}
                          priority={i === 0}
                          sizes="(min-width: 1024px) 62vw, 1px"
                          className="block h-auto w-full"
                        />
                      </figure>
                      {p.phone && <PhoneFrame shot={p.phone} sizes="12rem" className="psc-phone" />}
                    </div>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
