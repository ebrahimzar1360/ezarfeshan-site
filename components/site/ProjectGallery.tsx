'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Shot } from '@/lib/content/project-shots'
import { ShotStage, ShotStrip } from './ShotFrames'

/**
 * /projects: on wide screens the composition (ShotStage) with thumbnails to
 * switch the desktop screen; on small screens a swipeable strip of every
 * screen, each one large enough to read (ShotStrip).
 */
export function ProjectGallery({ shots, title }: { shots: readonly Shot[]; title: string }) {
  const [i, setI] = useState(0)
  const desktops = shots.filter((s) => s.device === 'desktop')

  return (
    <>
      <div className="lg:hidden">
        <ShotStrip shots={shots} label={`صفحه‌های ${title}`} />
        {shots.length > 1 && <p className="mt-3 text-center text-200 text-text-muted">برای دیدن صفحه‌های دیگر بکشید</p>}
      </div>
      <div className="hidden lg:block">
        <ShotStage shots={shots} desktopIndex={i} />
        {desktops.length > 1 && (
          <div className="mt-6 flex justify-center gap-3" role="group" aria-label="صفحه‌های دیگر">
            {desktops.map((s, k) => (
              <button
                key={s.src}
                type="button"
                aria-pressed={k === i}
                aria-label={s.alt}
                onClick={() => setI(k)}
                className={`sf-thumb ${k === i ? 'is-on' : ''}`}
              >
                <Image src={s.src} alt="" width={s.width} height={s.height} sizes="8rem" className="block h-auto w-full" />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
