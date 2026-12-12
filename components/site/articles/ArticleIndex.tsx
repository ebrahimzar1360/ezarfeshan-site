import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { faNum } from '@/lib/format'
import type { ArticleCardData } from '@/lib/content/queries'

/**
 * The article list as a table of contents (owner's pick, 1405/09): one row
 * per piece — its number, the title large, its first topic, the reading
 * time. On a laptop with a mouse, pointing at a row (or focusing it) floats
 * the article's own cover beside it, tilted; a piece without a cover shows
 * none rather than a generated stand-in. Phones put the topic and time
 * under the title. `start` is the number of rows on earlier pages, so the
 * numbering runs on across pages.
 */
export function ArticleIndex({ items, start = 0 }: { items: ArticleCardData[]; start?: number }) {
  return (
    <ol className="ai">
      {items.map((a, i) => {
        const topic = a.topics[0]?.name
        return (
          <li key={a.slug} data-reveal style={{ '--d': Math.min(i, 6) } as CSSProperties}>
            <Link href={`/articles/${a.slug}`} className="ai-row">
              <span aria-hidden className="ai-num">
                {faNum(start + i + 1).padStart(2, '۰')}
              </span>
              <h2 className="ai-title">{a.title}</h2>
              <span className="ai-meta">
                {topic && <span className="ai-topic">{topic}</span>}
                <span className="ai-time">{faNum(a.readingMinutes)} دقیقه</span>
              </span>
              {a.coverImage && (
                <span aria-hidden className="ai-pv">
                  <Image src={a.coverImage} alt="" fill sizes="20rem" />
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
