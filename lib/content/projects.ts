import { getSection } from '@/lib/cms/content'
import type { ImageValue } from '@/lib/cms/fields'
import { projectPhoto } from './photos'
import { projectShots, projectViews, type ProjectViews, type Shot } from './project-shots'

/**
 * The products on /projects and the homepage preview.
 *
 * Copy is the owner's, verbatim (brief of 1405/07/24). All three are "در حال
 * توسعه": nothing here claims a launch, a client or a result.
 *
 * A project carries either `image` (a real picture from the owner, in
 * public/projects/) or `mock`, which selects the placeholder illustration in
 * components/site/ProjectMock.tsx. The mocks are drawn UI sketches, not
 * screenshots — replace each with a real screenshot when one exists (tracked in
 * docs/OPEN-QUESTIONS.md). Until then a project with a picture in the image
 * pack (lib/content/photos.ts) shows that, marked `illustrative`.
 */
export type ProjectImage = {
  readonly src: string
  readonly width: number
  readonly height: number
  readonly alt: string
  /** cover fills the frame; contain keeps a portrait device whole on white */
  readonly fit: 'cover' | 'contain'
  /** frame colour for `contain`, sampled from the picture's own edge */
  readonly bg?: string
  /** a conceptual picture, not the product: the label that says so on it */
  readonly illustrative?: string
}

export type Project = {
  readonly slug: string
  readonly title: string
  /** the product's own name: the title up to its «|» */
  readonly name: string
  /** its page (/projects/<slug>): a short line, one or two sentences, up to three labels, a button */
  readonly tagline: string
  readonly lead: string
  readonly features: readonly string[]
  readonly cta?: { readonly label: string; readonly href: string }
  readonly text: string
  readonly status: string
  readonly mock?: 'performance' | 'tama' | 'intelligence'
  readonly image?: ProjectImage
  /** real screenshots (lib/content/project-shots.ts); when present they are what is shown */
  readonly shots: readonly Shot[]
  readonly link?: { readonly label: string; readonly href: string }
  /** the parts being built, numbered in this order (CMS projects.modules); progress 0 = not stated */
  readonly modules: readonly { readonly label: string; readonly progress: number }[]
}

/**
 * Projects now live in the CMS (section `projects.items`, defaults in
 * lib/cms/registry.ts). This maps them onto the shape the cards and mocks
 * already draw, and drops hidden ones.
 */
export async function getProjects(): Promise<Project[]> {
  const [{ items, illustrativeNote }, { items: modules }] = await Promise.all([
    getSection('projects.items'),
    getSection('projects.modules'),
  ])
  return items
    .filter((p) => !p.hidden)
    .map((p) => {
      const image = p.image as ImageValue
      const hasImage = Boolean(image.src && image.width && image.height)
      const photo = hasImage ? null : projectPhoto(p.slug)
      return {
        slug: p.slug,
        title: p.title,
        name: p.title.split('|')[0]!.trim() || p.title,
        tagline: p.tagline,
        lead: p.lead || p.text,
        features: p.features
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean)
          .slice(0, 3),
        cta: p.cta.label && p.cta.href ? p.cta : undefined,
        text: p.text,
        status: p.status,
        mock: p.mock as Project['mock'],
        shots: projectShots(p.slug),
        modules: modules
          .filter((m) => m.slug === p.slug)
          .map((m) => ({ label: m.label, progress: Math.max(0, Math.min(100, Math.round(m.progress))) })),
        link: p.link.label && p.link.href ? p.link : undefined,
        image: hasImage
          ? {
              src: image.src,
              alt: image.alt,
              width: image.width!,
              height: image.height!,
              fit: p.fit === 'contain' ? 'contain' : 'cover',
              // near-white frame for a portrait device shown whole
              bg: p.fit === 'contain' ? 'rgb(250 248 246)' : undefined,
            }
          : photo
            ? { ...photo, fit: 'cover', illustrative: illustrativeNote || undefined }
            : undefined,
      }
    })
}

/**
 * The screens on a project's own page and card: its labelled real screens,
 * or, for a project added in the admin without any, its CMS picture alone.
 */
export function pageViews(p: Project): ProjectViews {
  const own = projectViews(p.slug)
  if (own.views.length > 0 || !p.image) return own
  return { views: [{ ...p.image, device: 'desktop', label: '' }] }
}
