'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Icon } from '@/components/ui/Icon'
import type { Service } from '@/lib/content/services'
import { ServiceRequestForm, type ServiceFormCopy } from './ServiceRequestForm'

export type ServiceLabels = {
  audience: string
  problem: string
  duration: string
  price: string
  details: string
  hint: string
}

/** how long the pointer has to rest on a closed panel before it opens */
const HOVER_INTENT_MS = 120
/**
 * Hover opens a panel only where the panels stand side by side (globals.css,
 * § SERVICES). Stacked, opening one moves the others up or down under a
 * resting pointer, which would open the next one, and so on.
 */
const SIDE_BY_SIDE = '(min-width: 1024px)'

/**
 * The services as picture panels (owner's pick, 1405/09): one per service,
 * side by side across one screen on a laptop, stacked on a phone. One is
 * open at a time. Closed, a panel is its picture's middle strip and the
 * service's short name. Open, it is wide: the problem in a few words, struck
 * through in gold, the name, one sentence, up to three labels and the
 * request button. Pressing a closed panel or focusing it opens it; on a
 * laptop, so does resting the pointer on it.
 *
 * The request button opens the one dialog the panels share, with the
 * service fixed; its details (audience, problem, outputs, time, price) sit
 * there under a fold. The open request is mirrored in the address
 * (?service=slug), so a link from the homepage, a message or an ad lands on
 * the form already open, and closing it leaves a clean /services.
 *
 * Every panel's copy is in the server HTML; a closed panel's fold is inert,
 * so the keyboard never lands on a button nobody can see.
 */
export function ServicesPanels({
  services,
  labels,
  form,
}: {
  services: readonly Service[]
  labels: ServiceLabels
  form: ServiceFormCopy
}) {
  const [active, setActive] = useState(0)
  const [requested, setRequested] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const intent = useRef<number | undefined>(undefined)
  const open = services.find((s) => s.slug === requested) ?? null

  useEffect(() => {
    setMounted(true)
    const slug = new URLSearchParams(window.location.search).get('service')
    const i = services.findIndex((s) => s.slug === slug)
    if (i < 0) return
    setActive(i)
    setRequested(services[i]!.slug)
  }, [services])

  useEffect(() => () => window.clearTimeout(intent.current), [])

  const request = useCallback((slug: string) => {
    setRequested(slug)
    const url = new URL(window.location.href)
    url.searchParams.set('service', slug)
    window.history.replaceState(null, '', url)
  }, [])

  const close = useCallback(() => {
    setRequested(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('service')
    window.history.replaceState(null, '', url)
  }, [])

  return (
    <>
      <ul className="svp-row" style={{ '--n': services.length } as CSSProperties}>
        {services.map((s, i) => {
          const on = i === active
          return (
            <li
              key={s.slug}
              id={s.slug}
              className="svp-panel"
              data-open={on || undefined}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse' || on || !window.matchMedia(SIDE_BY_SIDE).matches) return
                window.clearTimeout(intent.current)
                intent.current = window.setTimeout(() => setActive(i), HOVER_INTENT_MS)
              }}
              onPointerLeave={() => window.clearTimeout(intent.current)}
            >
              {s.image && (
                <div className="svp-media">
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    priority={i === 0}
                    className="svp-img"
                  />
                </div>
              )}
              <span aria-hidden className="svp-shade" />
              <span aria-hidden className="svp-plus" />

              <div className="svp-copy">
                {s.pain && (
                  <div className="svp-fold" inert={!on}>
                    <div>
                      <p className="svp-pain">
                        <s className="svp-strike">{s.pain}</s>
                      </p>
                    </div>
                  </div>
                )}
                <h2 className="svp-name">
                  <button
                    type="button"
                    className="svp-toggle"
                    aria-expanded={on}
                    aria-controls={`svp-${s.slug}`}
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                  >
                    {s.short}
                  </button>
                </h2>
                <div className="svp-fold" id={`svp-${s.slug}`} inert={!on}>
                  <div>
                    <div className="svp-more">
                      {s.line && <p className="svp-line">{s.line}</p>}
                      {s.chips.length > 0 && (
                        <ul className="svp-chips">
                          {s.chips.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      )}
                      <Button
                        type="button"
                        variant="gold"
                        size="lg"
                        className="svp-btn"
                        aria-haspopup="dialog"
                        onClick={() => request(s.slug)}
                      >
                        {s.button}
                        <Icon name="arrow" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {/* outside the dark section: the form keeps the page's own light surfaces */}
      {mounted &&
        createPortal(
          <Dialog open={open !== null} onClose={close} title={form.title} form>
            {open && (
              <ServiceRequestForm key={open.slug} service={open} copy={form} labels={labels} onClose={close} />
            )}
          </Dialog>,
          document.body,
        )}
    </>
  )
}
