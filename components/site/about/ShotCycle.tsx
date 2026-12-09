'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

export type CycleShot = { src: string; width: number; height: number; alt: string; title: string }

/**
 * The products' real screens, one at a time, crossfading every few seconds.
 * Reduced motion keeps the first. Pauses while the tab is hidden.
 */
export function ShotCycle({ shots, className = '' }: { shots: readonly CycleShot[]; className?: string }) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (shots.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (!document.hidden) setAt((i) => (i + 1) % shots.length)
    }, 3800)
    return () => clearInterval(id)
  }, [shots.length])

  return (
    <div className={`relative overflow-hidden ${className} rounded-xl border border-border bg-bg-band shadow-[0_14px_30px_-18px_var(--ink-30)]`}>
      {shots.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt={i === at ? s.alt : ''}
          aria-hidden={i !== at}
          width={s.width}
          height={s.height}
          sizes="(min-width: 1024px) 22vw, 90vw"
          className={`absolute inset-0 size-full object-cover object-top transition-opacity duration-700 ${
            i === at ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
      <span className="absolute bottom-2 start-2 rounded-md bg-bg-raised/90 px-2 py-0.5 text-200 font-bold">
        {shots[at]?.title}
      </span>
    </div>
  )
}
