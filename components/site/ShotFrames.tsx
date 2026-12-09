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
