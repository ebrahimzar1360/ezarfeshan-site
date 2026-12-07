import Image from 'next/image'
import type { Shot } from '@/lib/content/project-shots'

/** A desktop screenshot in a light browser window: three dots and an address pill, no brand. */
export function BrowserFrame({ shot, sizes, priority }: { shot: Shot; sizes: string; priority?: boolean }) {
  return (
    <figure className="sf-browser">
      <div aria-hidden className="sf-bar">
        <i />
        <i />
        <i />
        <span />
      </div>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} priority={priority} className="block h-auto w-full" />
    </figure>
  )
}

/** A phone screenshot in a dark bezel. */
export function PhoneFrame({ shot, sizes, className = '' }: { shot: Shot; sizes: string; className?: string }) {
  return (
    <figure className={`sf-phone ${className}`}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} className="block h-auto w-full rounded-[1.4rem]" />
    </figure>
  )
}

/**
 * A project's screens as one picture: the chosen desktop screen in a browser
 * window with the first phone screen standing in front of its end corner; or,
 * for a phone-only app, up to three phones side by side, the middle one raised.
 */
export function ShotStage({ shots, desktopIndex = 0, wide = false }: { shots: readonly Shot[]; desktopIndex?: number; wide?: boolean }) {
  const desktops = shots.filter((s) => s.device === 'desktop')
  const phones = shots.filter((s) => s.device === 'phone')
  const desk = desktops[desktopIndex] ?? desktops[0]

  if (desk) {
    const phone = phones[0]
    return (
      <div className={`relative ${phone ? 'pb-[8%] pe-[12%]' : ''}`}>
        <BrowserFrame shot={desk} sizes={wide ? '(min-width: 1024px) 40rem, 92vw' : '(min-width: 1024px) 34rem, 92vw'} />
        {phone && <PhoneFrame shot={phone} sizes="10rem" className="absolute bottom-0 end-0 w-[26%]" />}
      </div>
    )
  }

  const row = phones.slice(0, 3)
  return (
    <div className="flex items-end justify-center gap-[3%] px-[4%]">
      {row.map((s, i) => {
        const mid = row.length === 3 ? i === 1 : i === 0
        return <PhoneFrame key={s.src} shot={s} sizes="12rem" className={mid ? 'w-[33%] -translate-y-[6%]' : 'w-[28%]'} />
      })}
    </div>
  )
}
