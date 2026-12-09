'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Shot, View } from '@/lib/content/project-shots'
import { PhoneFrame } from '../ShotFrames'

/**
 * A project page's picture: the chosen screen in a browser window with the
 * customer phone standing over its far corner, and one small button per
 * screen under it to switch. A phone-only app shows its phones side by side,
 * the chosen one in the middle and larger. Every screen is in the page from
 * the start and the switch is a crossfade, so nothing loads on a click.
 */
export function ProjectViewer({ views, phone, label }: { views: readonly View[]; phone?: Shot; label: string }) {
  const [at, setAt] = useState(0)
  const phones = views[0]?.device === 'phone'

  return (
    <div className="pjd-vis">
      {phones ? (
        <div className="pjd-phones">
          {[at - 1, at, at + 1].map((k, i) => {
            const n = views.length
            const s = views[((k % n) + n) % n]!
            if (n < 3 && i !== 1) return null
            return (
              <PhoneFrame
                key={`${s.src}-${i}`}
                shot={s}
                sizes="(min-width: 1024px) 14rem, 30vw"
                className={i === 1 ? 'pjd-phone-mid' : 'pjd-phone-side'}
              />
            )
          })}
        </div>
      ) : (
        <div className={`pjd-stage ${phone ? 'has-phone' : ''}`}>
          <figure className="sf-browser pjd-browser">
            <div aria-hidden className="sf-bar">
              <i />
              <i />
              <i />
              <span />
            </div>
            <div className="relative">
              {views.map((s, i) => (
                <Image
                  key={s.src}
                  src={s.src}
                  alt={i === at ? s.alt : ''}
                  aria-hidden={i !== at}
                  width={s.width}
                  height={s.height}
                  priority={i === 0}
                  sizes="(min-width: 1024px) 46rem, 92vw"
                  className={`block h-auto w-full transition-opacity duration-500 ${
                    i === 0 ? '' : 'absolute inset-0'
                  } ${i === at ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
            </div>
          </figure>
          {phone && <PhoneFrame shot={phone} sizes="(min-width: 1024px) 11rem, 24vw" className="pjd-phone" />}
        </div>
      )}

      {views.length > 1 && (
        <div className="pjd-thumbs" role="group" aria-label={label}>
          {views.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className="pjd-thumb"
            >
              <Image
                src={s.src}
                alt=""
                width={s.width}
                height={s.height}
                sizes="4rem"
                className={phones ? 'pjd-thumb-img is-phone' : 'pjd-thumb-img'}
              />
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
