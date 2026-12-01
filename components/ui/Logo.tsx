import Image from 'next/image'
import Link from 'next/link'

/**
 * Header / footer lockup: the EZ ribbon mark, a thin gold rule, then the name
 * as live text. Persian only — the Latin name and the "Management × AI"
 * subline were removed at the owner's request (1405/09): on an all-Persian
 * page they read as decoration.
 *
 * The mark is the owner's burgundy/champagne ribbon EZ (tools/logo/cut-v5.mjs).
 * On light paper it sits in its own dark tile, as the brand sheet's app icon
 * does — its ribbon shading is the ground colour and cannot be keyed onto ivory.
 * The `light` tone, for the dark footer, uses the mark keyed off its ground.
 */
export function Logo({ tone = 'default', name }: { tone?: 'default' | 'light'; name: string }) {
  const light = tone === 'light'
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-3 no-underline ${light ? 'text-paper hover:text-paper' : 'text-current hover:text-current'}`}
      aria-label={`${name} — صفحهٔ اصلی`}
    >
      <Image
        src={light ? '/brand/ez-monogram-light.webp' : '/brand/ez-monogram.webp'}
        alt=""
        width={light ? 640 : 256}
        height={light ? 389 : 256}
        sizes={light ? '80px' : '48px'}
        priority
        className={`h-11 w-auto shrink-0 ${light ? '' : 'rounded-[22%] shadow-sm'}`}
      />
      <span aria-hidden className="h-9 w-px shrink-0 bg-gold" />
      <span className="text-500 font-extrabold leading-none">{name}</span>
    </Link>
  )
}
