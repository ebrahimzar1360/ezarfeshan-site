import Image from 'next/image'
import type { Shot } from '@/lib/content/project-shots'

/** A desktop screenshot in a light browser window: three dots and an address pill, no brand. */
export function BrowserFrame({ shot, sizes }: { shot: Shot; sizes: string }) {
  return (
    <figure className="sf-browser">
      <div aria-hidden className="sf-bar">
        <i />
        <i />
        <i />
        <span />
      </div>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="block h-auto w-full" />
    </figure>
  )
}

/**
 * A phone screenshot in a modern phone: thin dark bezel, large corners, the
 * camera island. Sizes inside are in container units, so the phone keeps its
 * proportions at any width.
 */
export function PhoneFrame({ shot, sizes, className = '' }: { shot: Shot; sizes: string; className?: string }) {
  return (
    <figure className={`sf-phone ${className}`}>
      <div className="sf-phone-body">
        <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="sf-phone-screen" />
        <span aria-hidden className="sf-island" />
      </div>
    </figure>
  )
}

/**
 * A project's screens as one composition (wide screens): the chosen desktop
 * screen in a browser window, with the first phone screen standing in front
 * of its end side and reaching below it; or, for a phone-only app, three
 * phones side by side, the middle one larger and raised.
 */
export function ShotStage({ shots, desktopIndex = 0 }: { shots: readonly Shot[]; desktopIndex?: number }) {
  const desktops = shots.filter((s) => s.device === 'desktop')
  const phones = shots.filter((s) => s.device === 'phone')
  const desk = desktops[desktopIndex] ?? desktops[0]

  if (desk) {
    const phone = phones[0]
    if (!phone) return <BrowserFrame shot={desk} sizes="(min-width: 1024px) 40rem, 92vw" />
    return (
      <div className="relative pb-[13%]">
        <div className="w-[82%]">
          <BrowserFrame shot={desk} sizes="(min-width: 1024px) 34rem, 80vw" />
        </div>
        <PhoneFrame shot={phone} sizes="(min-width: 1024px) 11rem, 25vw" className="absolute bottom-0 end-0 w-[25%]" />
      </div>
    )
  }

  // the first (main) phone in the middle
  const row = phones.length >= 3 ? [phones[1]!, phones[0]!, phones[2]!] : phones.slice(0, 2)
  return (
    <div className="flex items-center justify-center gap-[4%]">
      {row.map((s, i) => {
        const mid = row.length === 3 ? i === 1 : i === 0
        return (
          <PhoneFrame
            key={s.src}
            shot={s}
            sizes="(min-width: 1024px) 13rem, 30vw"
            className={mid ? 'z-[1] w-[33%]' : 'w-[27%] opacity-95'}
          />
        )
      })}
    </div>
  )
}

/**
 * Small screens: every shot is one slide of a horizontal strip that snaps,
 * the next one peeking in so it reads as swipeable. Phone screens lead;
 * desktop shots fill most of the width, phones stand at a phone's width.
 */
export function ShotStrip({ shots, label }: { shots: readonly Shot[]; label: string }) {
  // phone screens first: on a phone they are the ones that read at full size
  const ordered = [...shots.filter((s) => s.device === 'phone'), ...shots.filter((s) => s.device === 'desktop')]
  return (
    <div className="sf-strip" role="region" aria-label={label} tabIndex={0}>
      {ordered.map((s) =>
        s.device === 'desktop' ? (
          <div key={s.src} className="sf-slide w-[86%]">
            <BrowserFrame shot={s} sizes="86vw" />
          </div>
        ) : (
          <div key={s.src} className="sf-slide w-[56%]">
            <PhoneFrame shot={s} sizes="56vw" />
          </div>
        ),
      )}
    </div>
  )
}

/**
 * The homepage stage on a phone: a project's phone screens side by side when
 * it has any (they read at this size), else its main desktop screen.
 */
export function ShotCompact({ shots }: { shots: readonly Shot[] }) {
  const phones = shots.filter((s) => s.device === 'phone').slice(0, 2)
  if (phones.length > 0)
    return (
      <div className="flex justify-center gap-[5%]">
        {phones.map((s) => (
          <PhoneFrame key={s.src} shot={s} sizes="44vw" className="w-[44%]" />
        ))}
      </div>
    )
  const desk = shots.find((s) => s.device === 'desktop')
  return desk ? <BrowserFrame shot={desk} sizes="92vw" /> : null
}
