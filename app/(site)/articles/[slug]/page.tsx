import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { ArticleJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { ArticleIndex } from '@/components/site/articles/ArticleIndex'
import {
  TableOfContentsInline,
  TableOfContentsSticky,
} from '@/components/ui/TableOfContents'
import { Container } from '@/components/ui/Container'
import { DraftNotice } from '@/components/ui/DraftNotice'
import { ReadingProgress } from '@/components/ui/ReadingProgress'
import { ShareRow } from '@/components/ui/ShareRow'
import { createMdxComponents } from '@/components/ui/mdx'
import { extractHeadings, hasDraftMarker, prepareMdx } from '@/lib/content/mdx'
import { getArticleBySlug, getPublishedArticles, getRelatedArticles } from '@/lib/content/queries'
import { faNum, formatDate } from '@/lib/format'
import { Inline } from '@/components/cms/Inline'
import { getSection } from '@/lib/cms/content'
import { absoluteUrl, ogFallback } from '@/lib/cms/metadata'
import { getIdentity } from '@/lib/cms/site'
import { site } from '@/lib/site'

export const revalidate = 3600

/**
 * Articles published from the admin after the last build must render on demand,
 * not 404 until someone redeploys. Next defaults this to true, but leaving it
 * implicit is how a CMS silently stops publishing — the value is stated so the
 * behaviour is a decision rather than a default nobody checked.
 */
export const dynamicParams = true


/** The share image: the article's own OG image, else its cover, else the generated card. */
function shareImage(article: { title: string; ogImage: string | null; coverImage: string | null }) {
  const own = article.ogImage || article.coverImage
  return own ? absoluteUrl(own) : ogFallback(article.title, 'مقاله')
}

export async function generateStaticParams() {
  const articles = await getPublishedArticles()
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticleBySlug(slug)
  if (!article) return {}

  const identity = await getIdentity()
  const image = shareImage(article)
  const description = article.seoDescription ?? article.excerpt

  return {
    title: article.seoTitle ?? article.title,
    description,
    alternates: { canonical: article.canonicalUrl || `/articles/${article.slug}` },
    ...(article.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'article',
      title: article.seoTitle ?? article.title,
      description,
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.author?.name ?? identity.name],
      tags: article.topics.map((t) => t.name),
      images: [{ url: image, alt: article.coverAlt || article.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seoTitle ?? article.title,
      description,
      images: [image],
    },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticleBySlug(slug)
  if (!article) notFound()

  const topicSlugs = article.topics.map((t) => t.slug)
  const [related, identity, author, copy] = await Promise.all([
    getRelatedArticles(article.slug, topicSlugs),
    getIdentity(),
    getSection('misc.author'),
    getSection('articles.index'),
  ])
  const authorName = article.author?.name ?? identity.name
  const portrait = identity.portrait.src ? identity.portrait : null
  const url = `${site.url}/articles/${article.slug}`
  const headings = extractHeadings(article.body)

  // No visible trail any more (the topic link above the title does its job);
  // search engines still get the BreadcrumbList.
  const trail = [
    { name: 'مقالات', path: '/articles' },
    ...(article.topics[0]
      ? [{ name: article.topics[0].name, path: `/topics/${article.topics[0].slug}` }]
      : []),
    { name: article.title, path: `/articles/${article.slug}` },
  ]

  const topic = article.topics[0]
  const authorLink = [author.primary, author.secondary].find((l) => l.label && l.href)

  return (
    <article>
      <ArticleJsonLd
        title={article.title}
        description={article.excerpt}
        slug={article.slug}
        publishedAt={article.publishedAt}
        updatedAt={article.updatedAt}
        readingMinutes={article.readingMinutes}
        topics={article.topics}
        image={shareImage(article)}
      />
      <BreadcrumbJsonLd trail={trail} />

      {/* Article page (owner's pick, 1405/09): the first screen in two
          halves — title, lead and byline on the reading side, the cover
          opposite — then the body with a rail beside it on lg and up. */}
      <Container>
        <header className={article.coverImage ? 'ar-hero' : 'ar-hero ar-hero-plain'}>
          <div className="ar-head">
            <p className="ar-kick enter">
              {topic && <Link href={`/topics/${topic.slug}`}>{topic.name}</Link>}
              {topic && <span aria-hidden className="ar-dot" />}
              <span>{faNum(article.readingMinutes)} دقیقه مطالعه</span>
            </p>
            <h1 className="ar-title enter" style={{ animationDelay: '80ms' }}>
              {article.title}
            </h1>
            <p className="ar-lead enter" style={{ animationDelay: '160ms' }}>
              {article.excerpt}
            </p>
            <div className="ar-by enter" style={{ animationDelay: '240ms' }}>
              {portrait && <Image src={portrait.src} alt="" width={44} height={44} />}
              <div>
                <p className="ar-by-name">{authorName}</p>
                {article.publishedAt && (
                  <time dateTime={article.publishedAt.toISOString()}>
                    {formatDate(article.publishedAt)}
                  </time>
                )}
              </div>
            </div>
          </div>
          {article.coverImage && (
            <figure className="ar-cover">
              <Image
                src={article.coverImage}
                alt={article.coverAlt ?? ''}
                fill
                sizes="(min-width: 1024px) 38rem, 100vw"
                priority
              />
            </figure>
          )}
        </header>
      </Container>

      {/* The rail comes first in the DOM, so under dir="rtl" it sits on the
          reading-start side. The body keeps its own wrapper: the gold reading
          rail is positioned against that div. */}
      <Container className="ar-wrap">
        <aside className="ar-rail">
          <TableOfContentsSticky headings={headings} />
          <ShareRow url={url} title={article.title} />
        </aside>
        <div className="ar-body">
          <ReadingProgress />
          {hasDraftMarker(article.body) && <DraftNotice />}
          <TableOfContentsInline headings={headings} />
          <div className="prose">
            <MDXRemote source={prepareMdx(article.body)} components={createMdxComponents()} />
          </div>
          <div className="ar-share-end">
            <ShareRow url={url} title={article.title} />
          </div>
        </div>
      </Container>

      <Container className="ar-end">
        <div className="ar-author">
          {portrait && <Image src={portrait.src} alt="" width={72} height={72} />}
          <div>
            <p className="ar-author-name">{authorName}</p>
            <p className="ar-author-bio">
              <Inline text={author.bio || identity.description} />
            </p>
          </div>
          {authorLink && (
            <Link href={authorLink.href} className="ar-author-link">
              {authorLink.label}
            </Link>
          )}
        </div>

        {related.length > 0 && (
          <section aria-labelledby="ar-next" className="ar-next">
            <h2 id="ar-next" className="ar-next-title">
              {copy.relatedTitle}
            </h2>
            <ArticleIndex items={related} level={3} />
          </section>
        )}
      </Container>
    </article>
  )
}
