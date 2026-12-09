import Image from 'next/image'
import Link from 'next/link'
import type { Shot, View } from '@/lib/content/project-shots'
import type { Project } from '@/lib/content/projects'

/**
 * One product on /projects: a card in the product's own colours with its
 * status, name and short line, and its main screen rising from the card's
 * foot (a phone-only app: its phones). The whole card is the link to the
 * product's page. `wide` lays copy and screen side by side.
 */
export function ProjectTile({
  project: p,
  views,
  phone,
  wide,
  openLabel,
}: {
  project: Project
  views: readonly View[]
  phone?: Shot
  wide?: boolean
  openLabel: string
}) {
  const first = views[0]
  const phones = first?.device === 'phone'

  return (
    <Link href={`/projects/${p.slug}`} data-product={p.slug} className={`pjc tone-inverse ${wide ? 'is-wide' : ''}`}>
      <div aria-hidden className="pjd-ground" />
      <div className="pjc-copy">
        {p.status && (
          <p className="pjd-pill !mt-0">
            <i aria-hidden />
            {p.status}
          </p>
        )}
        <h2 className="pjc-title">{p.name}</h2>
        {(p.tagline || p.text) && <p className="pjc-tag">{p.tagline || p.text}</p>}
        {wide && p.lead && <p className="pjd-lead">{p.lead}</p>}
        {openLabel && (
          <span className="pjc-open">
            {openLabel}
            <span aria-hidden>←</span>
          </span>
        )}
      </div>
      {first && (
        <div aria-hidden className={`pjc-pic ${phones ? 'is-phones' : ''}`}>
          {phones ? (
            (views.length >= 3 ? [views[1]!, views[0]!, views[2]!] : views.slice(0, 2)).map((s) => (
              <Image
                key={s.src}
                src={s.src}
                alt=""
                width={s.width}
                height={s.height}
                sizes="(min-width: 768px) 12rem, 30vw"
                className={`pjc-phone ${s === first ? 'is-mid' : ''}`}
              />
            ))
          ) : (
            <>
              <div className="pjc-browser">
                <Image
                  src={first.src}
                  alt=""
                  width={first.width}
                  height={first.height}
                  sizes={wide ? '(min-width: 1024px) 44rem, 90vw' : '(min-width: 768px) 36rem, 90vw'}
                  className="block h-auto w-full"
                />
              </div>
              {phone && (
                <Image src={phone.src} alt="" width={phone.width} height={phone.height} sizes="10rem" className="pjc-phone is-front" />
              )}
            </>
          )}
        </div>
      )}
    </Link>
  )
}
