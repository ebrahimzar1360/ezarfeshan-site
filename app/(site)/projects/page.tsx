import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { ProjectTile } from '@/components/site/projects/ProjectTile'
import { ProjectsShowcase } from '@/components/site/projects/ProjectsShowcase'
import { EmptyState } from '@/components/ui/EmptyState'
import { getSection } from '@/lib/cms/content'
import { cmsMetadata } from '@/lib/cms/metadata'
import { plainInline } from '@/lib/cms/tokens'
import { getProjects, pageViews } from '@/lib/content/projects'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('projects.seo', '/projects', 'پروژه‌ها')
}

/**
 * The showcase (owner, 1405/09/19: the pictures are what matters, drop the
 * rest). No masthead photo and no closing band: the page opens dark under
 * the header with the products themselves. Laptop and up: ProjectsShowcase,
 * one still screen the products scroll through, each in its own palette.
 * Phones: a stack of large product-coloured cards (ProjectTile), each the
 * link to its page. List and order: CMS projects.items; the heading is
 * projects.band.title.
 */
export default async function ProjectsPage() {
  const [band, page, projects] = await Promise.all([getSection('projects.band'), getSection('projects.page'), getProjects()])
  const title = plainInline(band.title)

  const items = projects.map((p) => {
    const { views, phone } = pageViews(p)
    return { project: p, views, phone }
  })

  return (
    <section className="psc tone-inverse">
      {projects.length === 0 ? (
        <div className="px-4 py-16">
          <h1 className="mb-8 text-center text-700 font-black">{title}</h1>
          <EmptyState title="پروژه‌ای برای نمایش نیست" body="به‌زودی پروژه‌های تازه اینجا معرفی می‌شوند." />
        </div>
      ) : (
        <>
          <div className="hidden lg:block">
            <ProjectsShowcase
              title={title}
              openLabel={page.openLabel}
              items={items.map(({ project: p, views, phone }) => ({
                slug: p.slug,
                name: p.name,
                tagline: p.tagline || p.text,
                status: p.status,
                shots: views.slice(0, 3),
                phone,
              }))}
            />
          </div>

          <div className="psc-phonelist lg:hidden">
            <h1 className="text-700 font-black">{title}</h1>
            <ul className="mt-6 grid gap-5 md:grid-cols-2">
              {items.map(({ project: p, views, phone }, i) => (
                <li key={p.slug} id={p.slug} data-reveal style={{ '--d': i % 2 } as CSSProperties}>
                  <ProjectTile project={p} views={views} phone={phone} openLabel={page.openLabel} />
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  )
}
