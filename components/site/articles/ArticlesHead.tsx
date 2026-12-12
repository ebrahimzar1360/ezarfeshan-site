import type { ReactNode } from 'react'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { TopicChips, type TopicChip } from '@/components/ui/TopicChips'

/**
 * The head of every article list (/articles, its pages, /topics/<slug>): the
 * title large, one line under it, the topic chips under that. No
 * masthead picture — the list is the page.
 */
export function ArticlesHead({
  title,
  lead,
  topics,
  activeSlug,
  trail,
}: {
  title: ReactNode
  lead?: ReactNode
  topics: TopicChip[]
  activeSlug?: string
  /** a topic page's trail: the small breadcrumb, and its JSON-LD */
  trail?: { name: string; path: string }[]
}) {
  return (
    <div className="ai-head">
      <div>
        {trail && (
          <div className="mb-5">
            <Breadcrumb trail={trail} />
          </div>
        )}
        <h1 className="ai-h1">{title}</h1>
        {lead && <p className="ai-lead">{lead}</p>}
      </div>
      <TopicChips topics={topics} activeSlug={activeSlug} />
    </div>
  )
}
