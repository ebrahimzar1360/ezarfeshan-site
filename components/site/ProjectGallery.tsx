'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Shot } from '@/lib/content/project-shots'
import { ShotStage } from './ShotFrames'

/**
 * /projects: a project's screens, the chosen desktop screen large, and a row
 * of thumbnails underneath to switch between them. Phone-only apps show all
 * their phones at once, so they get no thumbnails.
 */
export function ProjectGallery({ shots }: { shots: readonly Shot[] }) {
  const [i, setI] = useState(0)
  const desktops = shots.filter((s) => s.device === 'desktop')

  return (
    <div>
      <ShotStage shots={shots} desktopIndex={i} wide />
      {desktops.length > 1 && (
        <div className="mt-5 flex justify-center gap-3" role="group" aria-label="صفحه‌های دیگر">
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
  )
}
