import Image from 'next/image'
import type { CSSProperties } from 'react'
import { Container } from '@/components/ui/Container'
import { getSection } from '@/lib/cms/content'
import { PILLAR_PHOTOS } from '@/lib/content/photos'
import { faNum } from '@/lib/format'

type Kind = keyof typeof PILLAR_PHOTOS
const kindOf = (k: string): Kind => (k in PILLAR_PHOTOS ? (k as Kind) : 'processes')

/**
 * "از شفافیت تا هوشمندی" as a growth line (owner's pick, 1405/09/17): the
 * steps side by side on one screen, each picture larger than the one before
 * — gears, then the database, then the robot — standing on one hairline, the
 * step's number, tag, title and line under it. A dashed gold arc leads from
 * each step to the next. They arrive in order as the section comes into view
 * (data-reveal with a stagger), then float gently. On a phone they stack, each
 * rising in as it is reached.
 *
 * Copy, order and each step's picture (`kind`) come from the CMS
 * (home.pillars); the pictures are the owner's own renders (PILLAR_PHOTOS)
 * and decorative. Replaced a three-screen sticky scroll the owner did not like.
 */
export async function Pillars() {
  const { title, cards } = await getSection('home.pillars')
  if (cards.length === 0) return null
  const n = cards.length
  const scale = (i: number) => (n === 1 ? 1 : 0.6 + (0.4 * i) / (n - 1))

  return (
    <section className="py-16 md:py-24">
      <Container>
        <header className="mb-10 text-center md:mb-14" data-reveal>
          <h2 className="text-700 font-extrabold md:text-800">{title}</h2>
          <span aria-hidden className="mx-auto mt-5 block h-1 w-14 rounded-full bg-gold" />
        </header>

        <ol className="pg grid gap-y-14 md:gap-y-0" style={{ '--n': n } as CSSProperties}>
          {cards.map((c, i) => {
            const photo = PILLAR_PHOTOS[kindOf(c.kind)]
            return (
              <li key={i} className="pg-step text-center" data-reveal style={{ '--d': i * 4 } as CSSProperties}>
                <div className="pg-figure">
                  <div className="pg-float" style={{ height: `${scale(i) * 100}%`, '--i': i } as CSSProperties}>
                    <Image
                      src={photo.src}
                      alt=""
                      width={photo.width}
                      height={photo.height}
                      sizes="(min-width: 768px) 20rem, 60vw"
                      className="pg-img"
                    />
                  </div>
                  {i < n - 1 && (
                    <svg
                      aria-hidden
                      className="pg-arc"
                      viewBox="0 0 140 60"
                      style={{ insetBlockStart: `${(1 - scale(i + 1)) * 85}%` }}
                    >
                      {/* drawn right to left: the next step sits on the end side */}
                      <path d="M134 50 Q70 -12 10 34" />
                      <path d="M10 34 l11 -2 M10 34 l3 -10" />
                    </svg>
                  )}
                </div>
                <p className="mt-6 text-300 font-bold text-link">
                  {faNum(i + 1).padStart(2, '۰')}
                  {c.tag && <> · {c.tag}</>}
                </p>
                <h3 className="mt-2 font-display text-[clamp(1.7rem,1.3rem+1.2vw,2.2rem)] font-bold leading-snug">{c.title}</h3>
                {c.text && <p className="mx-auto mt-2 max-w-[20rem] text-400 leading-relaxed text-text-muted">{c.text}</p>}
              </li>
            )
          })}
        </ol>
      </Container>
    </section>
  )
}
