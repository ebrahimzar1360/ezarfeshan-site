'use client'

import { useEffect } from 'react'

/**
 * Tells the glass header what it is floating over. It looks at the page just
 * under the middle of the bar: inside a `.tone-inverse` section (the hero, the
 * inner-page bands, the CTA band, the footer) the glass goes dark with light
 * type; anywhere else it is light glass with the page's own type. Sets
 * `data-tone` on the header; the CSS (.glass-bar in globals.css) does the rest.
 * Renders nothing.
 */
export function HeaderTone() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-header')
    const bar = header?.querySelector<HTMLElement>('.glass-bar')
    if (!header || !bar) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = bar.getBoundingClientRect()
      const under = document
        .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .find((el) => !header.contains(el))
      header.dataset.tone = under?.closest('.tone-inverse') ? 'dark' : 'light'
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return null
}
