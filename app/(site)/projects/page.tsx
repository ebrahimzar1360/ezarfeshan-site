import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { CmsCta } from '@/components/cms/CmsCta'
import { Inline } from '@/components/cms/Inline'
import { PageBand } from '@/components/site/PageBand'
import { ProjectTile } from '@/components/site/projects/ProjectTile'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { getSection } from '@/lib/cms/content'
import { cmsMetadata } from '@/lib/cms/metadata'
import { PAGE_PHOTOS } from '@/lib/content/photos'
import { getProjects, pageViews } from '@/lib/content/projects'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('projects.seo', '/projects', 'پروژه‌ها')
}

/**
 * The showcase: one card per product, each in the product's own colours, its
 * name, short line and main screen; the card opens the product's own page
 * (/projects/<slug>). The first card runs the full width. List and order:
 * CMS projects.items; card copy: tagline (or the old one-line text).
 */
export default async function ProjectsPage() {
  const [band, page, projects] = await Promise.all([getSection('projects.band'), getSection('projects.page'), getProjects()])

  return (
    <>
      <PageBand
        title={<Inline text={band.title} accentClass="text-gold-light" />}
        lead={band.lead ? <Inline text={band.lead} accentClass="text-gold-light" /> : undefined}
        photo={PAGE_PHOTOS.projects}
      />

      <section className="py-12 md:py-20">
        <Container>
          {projects.length === 0 ? (
            <EmptyState title="پروژه‌ای برای نمایش نیست" body="به‌زودی پروژه‌های تازه اینجا معرفی می‌شوند." />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 md:gap-6">
              {projects.map((p, i) => {
                const { views, phone } = pageViews(p)
                const lead = i === 0 && projects.length > 2
                return (
                  <li
                    key={p.slug}
                    id={p.slug}
                    data-reveal
                    style={{ '--d': i % 2 } as CSSProperties}
                    className={lead ? 'md:col-span-2' : ''}
                  >
                    <ProjectTile project={p} views={views} phone={phone} wide={lead} openLabel={page.openLabel} />
                  </li>
                )
              })}
            </ul>
          )}
        </Container>
      </section>

      <CmsCta section="projects.cta" />
    </>
  )
}
