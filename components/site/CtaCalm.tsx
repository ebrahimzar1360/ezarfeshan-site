import type { ReactNode } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'

type Action = { label: string; href: string }

/**
 * The homepage's closing invitation, the calm model (owner, 1405/09/17): on
 * the page's own paper between two hairlines — no box, no 3D, no glow. A
 * centred gold rule, one large line, one sentence, the burgundy button and a
 * quiet text link. about/projects keep the forest CtaBand.
 */
export function CtaCalm({ title, text, primary, secondary }: { title: ReactNode; text?: ReactNode; primary: Action; secondary?: Action }) {
  return (
    <section className="py-12 md:py-20">
      <Container>
        <div className="border-y border-border px-2 py-14 text-center md:py-20" data-reveal>
          <span aria-hidden className="mx-auto block h-1 w-14 rounded-full bg-gold" />
          <h2 className="mx-auto mt-7 max-w-[40rem] text-700 font-extrabold leading-tight md:text-800">{title}</h2>
          {text && <p className="mx-auto mt-5 max-w-[40rem] text-400 leading-prose text-text-muted">{text}</p>}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
            <Button href={primary.href} variant="brand" size="lg">
              {primary.label}
              <Icon name="arrow" />
            </Button>
            {secondary && (
              <Link
                href={secondary.href}
                className="text-300 font-bold text-text underline decoration-gold decoration-2 underline-offset-[0.6em] hover:text-accent"
              >
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}
