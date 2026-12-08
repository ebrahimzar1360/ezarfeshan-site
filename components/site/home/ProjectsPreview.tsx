import { getSection } from '@/lib/cms/content'
import { PHONE_PINNED, projectPins } from '@/lib/content/project-shots'
import { getProjects } from '@/lib/content/projects'
import { ProjectsBlueprint } from './ProjectsBlueprint'

/**
 * The homepage's projects: copy from the CMS (home.projects), the first
 * `count` projects as a build plan — one tab each, painted in the product's
 * own colours (ProjectsBlueprint).
 */
export async function ProjectsPreview() {
  const [s, projects] = await Promise.all([getSection('home.projects'), getProjects()])
  const shown = projects.slice(0, s.count)
  if (shown.length === 0) return null

  return (
    <ProjectsBlueprint
      copy={{ kicker: s.kicker, title: s.title, button: s.button, progressLabel: s.progressLabel, detailsLabel: s.detailsLabel, prevLabel: s.prevLabel, nextLabel: s.nextLabel }}
      items={shown.map((p) => ({
        project: p,
        pins: projectPins(p.slug),
        phonePinned: PHONE_PINNED.has(p.slug),
        href: p.link?.href ?? `/projects#${p.slug}`,
      }))}
    />
  )
}
