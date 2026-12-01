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
 * Hero: the owner himself, not a generated scene (1405/09 — the earlier
 * office render, gold light sweep and rising dust read as AI-made).
 *
 * His portrait at his own desk sits on the end side and fades into the dark
 * burgundy ground toward the copy (.hp-portrait in globals.css); on small
 * screens it fills the top and fades down to the copy at the foot. The picture
 * fades in once, the copy rises in once, and nothing moves after that. All of
 * it stops under reduced motion.
 *
 * No scrim over the picture: the fade itself keeps the copy on the plain dark
 * ground, and a tint over the face made it look muddy. Copy comes from the
 * CMS (home.hero).
 */
export async function Hero() {
  const hero = await getSection('home.hero')
  const photo = PAGE_PHOTOS.home

  return (
    <section className="tone-inverse relative isolate overflow-hidden bg-forest-deep">
      <div className="hp-portrait -z-10">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          sizes="(min-width: 48rem) 48vw, 100vw"
          className="object-cover object-[50%_12%]"
        />
      </div>

      <Container className="flex min-h-[clamp(40rem,92svh,50rem)] items-end pb-20 pt-24 md:min-h-[clamp(34rem,86svh,50rem)] md:items-center md:py-28">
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
