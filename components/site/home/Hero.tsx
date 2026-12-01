import Image from 'next/image'
import type { CSSProperties } from 'react'
import { Inline } from '@/components/cms/Inline'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { getSection } from '@/lib/cms/content'
import { PAGE_PHOTOS } from '@/lib/content/photos'

const rise = (s: number) => ({ '--dl': `${s}s` }) as CSSProperties

/**
 * Hero: the office scene from the owner's image pack (home-hero), toned down
 * by tools/photos/grade-office.mjs to read as a photograph — less golden glow
 * and saturation, a fine grain. The light sweep, dust motes, blur-in, drift and
 * pointer lean that made it read as AI-made were removed (1405/09); the
 * picture fades in once, the copy rises in once, and nothing moves after.
 *
 * Copy comes from the CMS (home.hero) as real text over .photo-scrim.
 */
export async function Hero() {
  const hero = await getSection('home.hero')
  const photo = PAGE_PHOTOS.home

  return (
    <section className="tone-inverse relative isolate overflow-hidden bg-forest-deep">
      {/* mirrored so that, read right to left like the headline, it runs from the
          piled paper under the copy to the calm dashboard beside it */}
      <div className="hp-in absolute inset-0 -z-10 -scale-x-100">
        <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="object-cover object-[85%_center]" />
      </div>
      <span aria-hidden className="photo-scrim absolute inset-0 -z-10" />

      <Container className="flex min-h-[clamp(34rem,86svh,50rem)] items-end pb-20 pt-24 md:items-center md:py-28">
        <div className="max-w-[38rem]">
          <span aria-hidden className="hero-rise hp-rule" style={rise(0)} />
          <h1 className="mt-6 text-[clamp(2.3rem,4vw,3.6rem)] font-black leading-[1.3] text-paper">
            <span className="hero-rise block" style={rise(0.15)}>
              <Inline text={hero.line1} accentClass="ink-sweep text-gold-light" />
            </span>
            {hero.line2 && (
              <span className="hero-rise block" style={rise(0.3)}>
                <Inline text={hero.line2} accentClass="ink-sweep text-gold-light" />
              </span>
            )}
          </h1>

          {hero.lead && (
            <p className="hero-rise mt-6 max-w-[30rem] text-500 leading-normal text-paper/85" style={rise(0.5)}>
              <Inline text={hero.lead} />
            </p>
          )}

          {hero.button.label && (
            <div className="hero-rise mt-9" style={rise(0.7)}>
              <Button href={hero.button.href} variant="gold" size="lg">
                {hero.button.label}
                <Icon name="arrow" />
              </Button>
            </div>
          )}
        </div>
      </Container>

      <span aria-hidden className="hp-cue" />
    </section>
  )
}
