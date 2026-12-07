'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, useState, type CSSProperties } from 'react'
import type { Project } from '@/lib/content/projects'
import { faNum } from '@/lib/format'

export type BlueprintItem = {
  project: Project
  /** numbered marks on the first desktop shot, physical % of the picture */
  pins: readonly (readonly [number, number])[]
  /** where «جزئیات پروژه» goes */
  href: string
}

type Copy = { kicker: string; title: string; button: { label: string; href: string }; progressLabel: string; detailsLabel: string }

/**
 * "پروژه‌های در حال توسعه" as a build plan (owner's pick, 1405/09): one tab
 * per project, and the chosen one's real screen beside the parts being built,
 * numbered on the screen and in the list. Each project paints the section in
 * its own product's colours (`[data-product]` in globals.css § BLUEPRINT); a
 * project without a palette keeps the brand's burgundy.
 *
 * Progress bars show only where the CMS states a number (projects.modules); a
 * module with 0 is listed without one. Phones get the essentials only: the
 * picture (the app's phone screen when there is one), the title and one
 * overall bar.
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

  return (
    <section className="pb tone-inverse relative overflow-hidden py-16 md:py-24" data-product={current}>
      {items.map((it, i) => (
        <div key={it.project.slug} aria-hidden data-product={it.project.slug} className={`pb-ground ${i === active ? 'is-on' : ''}`} />
      ))}
      <div aria-hidden className="pb-grid" />

      <div className="relative mx-auto w-full max-w-[78rem] px-5 md:px-8">
        <header className="flex flex-wrap items-end justify-between gap-5" data-reveal>
          <div>
            {copy.kicker && <p className="pb-accent hidden text-300 font-bold md:block">{copy.kicker}</p>}
            <h2 className="text-700 font-extrabold md:mt-2 md:text-800">{copy.title}</h2>
          </div>
          {copy.button.label && (
            <Link href={copy.button.href} className="pb-accent hidden text-300 font-bold md:inline">
              {copy.button.label} ←
            </Link>
          )}
        </header>

        <div role="tablist" aria-label={copy.title} className="pb-tabs" onKeyDown={onKey}>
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
    </section>
  )
}

function Panel({ item, copy, on, id, labelledBy }: { item: BlueprintItem; copy: Copy; on: boolean; id: string; labelledBy: string }) {
  const { project: p, pins, href } = item
  const desktop = p.shots.find((s) => s.device === 'desktop')
  const phones = p.shots.filter((s) => s.device === 'phone')
  const stated = p.modules.filter((m) => m.progress > 0)
  const overall = stated.length ? Math.round(stated.reduce((a, m) => a + m.progress, 0) / stated.length) : 0

  return (
    <div
      id={id}
      role="tabpanel"
      aria-labelledby={labelledBy}
      aria-hidden={!on}
      inert={!on}
      className={`pj-poster [grid-area:1/1] mt-7 grid items-center gap-6 md:mt-11 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16 ${on ? 'is-on' : 'max-md:hidden'}`}
    >
      {/* the picture */}
      <div className="relative">
        {desktop ? (
          <>
            <div className={`relative ${phones[0] ? 'hidden md:block' : ''}`}>
              <Image
                src={desktop.src}
                alt={desktop.alt}
                width={desktop.width}
                height={desktop.height}
                sizes="(min-width: 1024px) 46rem, 92vw"
                className="pb-shot"
              />
              {pins.slice(0, p.modules.length).map(([x, y], n) => (
                <span key={n} aria-hidden className="pb-pin hidden md:grid" style={{ left: `${x}%`, top: `${y}%` } as CSSProperties}>
                  {faNum(n + 1)}
                </span>
              ))}
            </div>
            {phones[0] && (
              <Image
                src={phones[0].src}
                alt={phones[0].alt}
                width={phones[0].width}
                height={phones[0].height}
                sizes="62vw"
                className="pb-phone mx-auto w-[62%] md:hidden"
              />
            )}
          </>
        ) : phones.length > 0 ? (
          <div className="flex items-start justify-center gap-4 md:gap-6">
            {phones.slice(0, 3).map((s, n) => (
              <Image
                key={s.src}
                src={s.src}
                alt={s.alt}
                width={s.width}
                height={s.height}
                sizes="(min-width: 1024px) 14rem, 46vw"
                className={`pb-phone w-[46%] md:w-[30%] ${n === 1 ? 'md:mt-10' : ''} ${n === 2 ? 'hidden md:block' : ''}`}
              />
            ))}
          </div>
        ) : p.image ? (
          <Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} sizes="(min-width: 1024px) 46rem, 92vw" className="pb-shot" />
        ) : null}
      </div>

      {/* the plan */}
      <div>
        {p.status && <p className="pb-status">{p.status}</p>}
        <h3 className="mt-2 text-500 font-extrabold leading-snug md:mt-3 md:text-600">{p.title}</h3>
        {p.text && <p className="mt-2 hidden text-300 leading-loose text-text-muted md:block">{p.text}</p>}

        {p.modules.length > 0 && (
          <ol className="mt-6 hidden md:block">
            {p.modules.map((m, n) => (
              <li key={n} className="pb-mod">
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
          <Link href={href} className="pb-accent mt-4 inline-block text-300 font-bold md:mt-6">
            {copy.detailsLabel} ←
          </Link>
        )}
      </div>
    </div>
  )
}

/** the tab shows the product's own name: the part before «|» or «—» in the CMS title */
function shortName(title: string) {
  return title.split(/[|—]/)[0]!.trim() || title
}
