import type { Metadata } from 'next'
import { Inline } from '@/components/cms/Inline'
import { ArticleIndex } from '@/components/site/articles/ArticleIndex'
import { ArticlesHead } from '@/components/site/articles/ArticlesHead'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { getSection } from '@/lib/cms/content'
import { cmsMetadata } from '@/lib/cms/metadata'
import { pageCount } from '@/lib/content/pagination'
import { getPublishedArticlesPage, getTopics } from '@/lib/content/queries'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('articles.seo', '/articles', 'یادداشت‌ها')
}

export default async function ArticlesPage() {
  const [{ items, total }, topics, copy] = await Promise.all([
    getPublishedArticlesPage(1),
    getTopics(),
    getSection('articles.index'),
  ])
  const chips = topics.map((t) => ({ slug: t.slug, name: t.name }))

  return (
    <Container className="ai-page">
      <ArticlesHead
        title={<Inline text={copy.title} />}
        lead={copy.lead ? <Inline text={copy.lead} /> : undefined}
        topics={chips}
      />

      {items.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          body={copy.emptyText}
          action={copy.emptyAction.label && copy.emptyAction.href ? copy.emptyAction : undefined}
        />
      ) : (
        <>
          <ArticleIndex items={items} />
          <Pagination
            page={1}
            count={pageCount(total)}
            hrefFor={(n) => (n === 1 ? '/articles' : `/articles/page/${n}`)}
          />
        </>
      )}
    </Container>
  )
}
