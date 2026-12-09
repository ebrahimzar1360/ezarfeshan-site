'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export type CycleShot = { src: string; width: number; height: number; alt: string; title: string; href?: string }

/**
 * The products' real screens, one at a time, crossfading every few seconds.
 * Reduced motion keeps the first. Pauses while the tab is hidden, and while
 * the pointer or focus is on it — the picture links to the product shown, so
 * it must not change under the click.
 */
export function ShotCycle({ shots, className = '' }: { shots: readonly CycleShot[]; className?: string }) {
  const [at, setAt] = useState(0)
  const [held, setHeld] = useState(false)
  useEffect(() => {
    if (held || shots.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (!document.hidden) setAt((i) => (i + 1) % shots.length)
    }, 3800)
    return () => clearInterval(id)
  }, [shots.length, held])

  const shown = shots[at]
  const box = `group relative block overflow-hidden ${className} rounded-xl border border-border bg-bg-band shadow-[0_14px_30px_-18px_var(--ink-30)]`
  const hold = {
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
  }
  const inner = (
    <>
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
      <span className="absolute bottom-2 start-2 inline-flex items-center gap-1 rounded-md bg-bg-raised/90 px-2 py-0.5 text-200 font-bold">
        {shown?.title}
        {shown?.href && (
          <span aria-hidden className="transition-transform group-hover:-translate-x-0.5">
            ←
          </span>
        )}
      </span>
    </>
  )

  return shown?.href ? (
    <Link href={shown.href} aria-label={shown.title} className={box} {...hold}>
      {inner}
    </Link>
  ) : (
    <div className={box}>{inner}</div>
  )
}
