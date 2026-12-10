import { getSection } from '@/lib/cms/content'
import type { ImageValue } from '@/lib/cms/fields'
import { servicePhoto, type SitePhoto } from './photos'

/**
 * The services on /services and the homepage preview, from the CMS section
 * `services.items` (defaults in lib/cms/registry.ts). Hidden ones are dropped
 * and the one-per-line outputs and chips become lists.
 *
 * The /services panels show `short`, `pain`, `line`, `chips` and `image`;
 * each falls back to something already there (the full title, the problem,
 * the first outputs, the shipped picture), so copy saved before those fields
 * existed still makes a whole panel.
 *
 * The same list is the server's allowlist: /api/leads accepts a service
 * request only for a slug found here, and stores that service's title.
 */
export type Service = {
  readonly slug: string
  readonly title: string
  /** the panel's name; the full title when the CMS gives none */
  readonly short: string
  /** the problem in a few words, struck through on the open panel ('' = none) */
  readonly pain: string
  /** one sentence on the open panel */
  readonly line: string
  /** up to three labels on the open panel */
  readonly chips: readonly string[]
  readonly image: SitePhoto | null
  readonly kind: string
  readonly audience: string
  readonly problem: string
  readonly outputsLabel: string
  readonly outputs: readonly string[]
  readonly duration: string
  readonly price: string
  readonly button: string
}

export function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export async function getServices(): Promise<Service[]> {
  const { items } = await getSection('services.items')
  return items
    .filter((s) => !s.hidden && s.slug && s.title)
    .map((s) => {
      const outputs = splitLines(s.outputs)
      const chips = splitLines(s.chips)
      return {
        slug: s.slug,
        title: s.title,
        short: s.short || s.title,
        pain: s.pain,
        line: s.line || s.problem,
        chips: (chips.length > 0 ? chips : outputs).slice(0, 3),
        image: panelImage(s.image as ImageValue, s.slug),
        kind: s.kind,
        audience: s.audience,
        problem: s.problem,
        outputsLabel: s.outputsLabel,
        outputs,
        duration: s.duration,
        price: s.price,
        button: s.button,
      }
    })
}

/** the CMS picture when it is whole (a source and both sizes), else the shipped one for the slug */
function panelImage(image: ImageValue, slug: string): SitePhoto | null {
  if (image.src && image.width && image.height) {
    return { src: image.src, alt: image.alt, width: image.width, height: image.height }
  }
  return servicePhoto(slug)
}

export async function findService(slug: string): Promise<Service | null> {
  return (await getServices()).find((s) => s.slug === slug) ?? null
}
