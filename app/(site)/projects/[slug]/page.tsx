import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import { ProjectViewer } from '@/components/site/projects/ProjectViewer'
import { getSection } from '@/lib/cms/content'
import { absoluteUrl, ogFallback } from '@/lib/cms/metadata'
import { getProjects, pageViews } from '@/lib/content/projects'

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = (await getProjects()).find((x) => x.slug === slug)
  if (!p) return {}
  const title = p.tagline ? `${p.name} — ${p.tagline}` : p.name
  const description = p.lead
  const canonical = `/projects/${p.slug}`
  const first = pageViews(p).views[0]
  const image = first?.device === 'desktop' ? absoluteUrl(first.src) : ogFallback(p.name, p.tagline || undefined)
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, images: [{ url: image, alt: first?.alt || p.name }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

/**
 * One product, one screen (owner, 1405/09/18: no scroll, little detail): the
 * name, a short line in the product's colour, one or two sentences, three
 * labels, one button and the neighbours; opposite, its real screens to switch
 * between. The ground is the product's own palette ([data-product], §
 * BLUEPRINT and § PROJECT PAGE in globals.css). Copy: CMS projects.items and
 * projects.page; screens: PROJECT_VIEWS.
 */
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [projects, copy] = await Promise.all([getProjects(), getSection('projects.page')])
  const i = projects.findIndex((p) => p.slug === slug)
  if (i < 0) notFound()
  const p = projects[i]!
  const n = projects.length
  const prev = n > 1 ? projects[(i - 1 + n) % n] : undefined
  const next = n > 2 || (n === 2 && i === 0) ? projects[(i + 1) % n] : undefined
  const { views, phone } = pageViews(p)

  return (
    <section data-product={p.slug} className="pjd tone-inverse">
      <div aria-hidden className="pjd-ground" />
      <div className="pjd-main">
        <div className="pjd-copy">
          {copy.crumb && (
            <nav aria-label="مسیر صفحه" className="pjd-crumb text-200 text-text-muted">
              <Link href="/projects" className="hover:text-text">
                {copy.crumb}
              </Link>
              <span aria-hidden> / </span>
              <span aria-current="page">{p.name}</span>
            </nav>
          )}
          {p.status && (
            <p className="pjd-pill hero-rise" style={{ '--dl': '0.05s' } as CSSProperties}>
              <i aria-hidden />
              {p.status}
            </p>
          )}
          <h1 className="pjd-title hero-rise" style={{ '--dl': '0.1s' } as CSSProperties}>
            {p.name}
          </h1>
          {p.tagline && (
            <p className="pjd-tag hero-rise" style={{ '--dl': '0.15s' } as CSSProperties}>
              {p.tagline}
            </p>
          )}
          {p.lead && (
            <p className="pjd-lead hero-rise" style={{ '--dl': '0.2s' } as CSSProperties}>
              {p.lead}
            </p>
          )}
          {p.features.length > 0 && (
            <ul className="pjd-chips hero-rise" style={{ '--dl': '0.25s' } as CSSProperties}>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          {p.cta && (
            <div className="pjd-cta hero-rise" style={{ '--dl': '0.3s' } as CSSProperties}>
              <Link href={p.cta.href} className="pjd-btn">
                {p.cta.label}
                <span aria-hidden>←</span>
              </Link>
            </div>
          )}
          {(prev || next) && (
            <nav aria-label="پروژه‌های دیگر" className="pjd-pager">
              {prev ? (
                <Link href={`/projects/${prev.slug}`} rel="prev">
                  <span>
                    <span aria-hidden>→ </span>
                    {copy.prevLabel}
                  </span>
                  <b>{prev.name}</b>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link href={`/projects/${next.slug}`} rel="next" className="text-end">
                  <span>{copy.nextLabel}</span>
                  <b>
                    {next.name}
                    <span aria-hidden> ←</span>
                  </b>
                </Link>
              )}
            </nav>
          )}
        </div>
        {views.length > 0 && <ProjectViewer views={views} phone={phone} label={copy.screensLabel || p.name} />}
      </div>
    </section>
  )
}
