'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { Project } from '@/lib/content/projects'
import { ProjectLink } from '../ProjectCard'
import { ProjectMock } from '../ProjectMock'
import { ShotCompact, ShotStage } from '../ShotFrames'
import { reducedMotion } from '../three/gate'

export type RoadmapItem = { project: Project; picture: string | null }

/**
 * "پروژه‌های در حال توسعه": the projects as a timeline grouped by their status
 * (exactly as the CMS says), and beside it the chosen project's real screens —
 * a browser window, a phone in front of it, or a row of phones (ShotStage,
 * screenshots in lib/content/project-shots.ts). The 3D path of pictures that
 * stood here before was replaced by the real screens (owner, 1405/09).
 *
 * Hovering, focusing or tapping a project shows its screens; when nobody is
 * choosing, the stage walks through them on its own. All the stages sit in one
 * grid cell, so the box keeps the tallest one's height and nothing jumps.
 */
export function ProjectsRoadmap({ items }: { items: RoadmapItem[] }) {
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const touched = useRef(0)

  const choose = (i: number) => {
    touched.current = performance.now()
    setActive(i)
  }

  // walk through the projects while the visitor is not choosing
  useEffect(() => {
    if (items.length < 2 || reducedMotion()) return
    const id = window.setInterval(() => {
      if (performance.now() - touched.current < 9000) return
      const root = rootRef.current
      if (!root) return
      const r = root.getBoundingClientRect()
      if (r.bottom < 0 || r.top > window.innerHeight) return
      setActive((a) => (a + 1) % items.length)
    }, 5000)
    return () => window.clearInterval(id)
  }, [items.length])

  // group by status, keeping the CMS order
  const groups: { status: string; rows: { it: RoadmapItem; i: number }[] }[] = []
  items.forEach((it, i) => {
    const status = it.project.status
    let g = groups.find((x) => x.status === status)
    if (!g) groups.push((g = { status, rows: [] }))
    g.rows.push({ it, i })
  })

  return (
    <div ref={rootRef} className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.2fr)] lg:gap-12">
      <div className="grid lg:order-last">
        {items.map((it, i) => (
          <div
            key={it.project.slug}
            aria-hidden={i !== active}
            className={`pj-poster [grid-area:1/1] self-center ${i === active ? 'is-on' : ''}`}
          >
            {it.project.shots.length > 0 ? (
              <>
                <div className="lg:hidden">
                  <ShotCompact shots={it.project.shots} />
                </div>
                <div className="hidden lg:block">
                  <ShotStage shots={it.project.shots} />
                </div>
              </>
            ) : (
              <div className="card-v3 overflow-hidden">
                {it.picture && !it.project.image ? (
                  <Image src={it.picture} alt="" width={1280} height={800} sizes="(min-width: 1024px) 34rem, 92vw" className="aspect-[8/5] w-full object-cover" />
                ) : (
                  <ProjectMock project={it.project} />
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card-v3 p-6 md:p-9" data-reveal>
        <ol className="rm-roadmap">
          {groups.map((g) => (
            <li key={g.status || 'none'}>
              {g.status && (
                <p className="rm-status">
                  <i aria-hidden />
                  {g.status}
                </p>
              )}
              <ul className="mt-3 grid gap-3">
                {g.rows.map(({ it, i }) => (
                  <li
                    key={it.project.slug}
                    className={`rm-item ${i === active ? 'is-on' : ''}`}
                    onMouseEnter={() => choose(i)}
                    onFocus={() => choose(i)}
                    onClick={() => choose(i)}
                  >
                    <span aria-hidden className="rm-thumb">
                      {it.picture ? (
                        <Image
                          src={it.picture}
                          alt=""
                          width={160}
                          height={100}
                          sizes="5rem"
                          className={`size-full ${it.project.image?.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                        />
                      ) : (
                        <span className="block size-full bg-bg-band" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <b className="block text-400 font-extrabold leading-snug">{it.project.title}</b>
                      {it.project.text && <span className="mt-1 block text-300 leading-normal text-text-muted">{it.project.text}</span>}
                      {it.project.link && <ProjectLink link={it.project.link} className="mt-2" />}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
