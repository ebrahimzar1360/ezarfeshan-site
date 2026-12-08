import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { getSection } from '@/lib/cms/content'
import { coverAlt } from '@/lib/content/cover'
import type { ArticleCardData } from '@/lib/content/queries'
import { faNum, formatDate } from '@/lib/format'

/**
 * "یادداشت‌ها و تجربه‌ها" on the homepage as a management-magazine front page
 * (owner's pick, 1405/09/17): the newest piece large on the reading side —
 * its cover, topic, title, excerpt and date — and the next ones as a clean
 * list beside it, no pictures (a lone second piece gets a smaller cover
 * card instead, so the column is not left empty). It replaced three equal cards with glossy 3D
 * topic renders, which read as generated.
 *
 * The featured cover is the article's own cover image (uploaded in the admin's
 * article editor); without one it is a typographic cover — the title in large
 * type on the burgundy band. With nothing published it shows a quiet empty
 * card rather than filler. Phones get the newest piece only — its picture and
 * title — and one button to the articles page (owner: too much on a phone).
 * Copy: CMS home.articles (`count` = featured + list).
 */
export async function ArticlesPreview({ articles }: { articles: ArticleCardData[] }) {
  const s = await getSection('home.articles')
  const [featured, ...rest] = articles

  return (
    <section className="bg-bg-band py-16 md:py-24">
      <Container>
        <header className="mb-10 flex flex-wrap items-end justify-between gap-5 md:mb-12" data-reveal>
          <div>
            <h2 className="text-700 font-extrabold md:text-800">{s.title}</h2>
            <span aria-hidden className="mt-5 block h-1 w-14 rounded-full bg-gold" />
            {s.lead && <p className="mt-5 hidden max-w-[34rem] text-400 leading-normal text-text-muted md:block">{s.lead}</p>}
          </div>
          {s.button.label && (
            <Button href={s.button.href} variant="outline" className="max-md:hidden">
              {s.button.label}
              <Icon name="arrow" />
            </Button>
          )}
        </header>

        {featured ? (
          <div className="grid gap-6 md:gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
            <Featured article={featured} />
            {/* phones: the newest piece only, then the way to the rest */}
            {s.moreLabel && s.button.href && (
              <Button href={s.button.href} variant="brand" size="lg" className="w-full md:hidden">
                {s.moreLabel}
                <Icon name="arrow" />
              </Button>
            )}
            {/* a single next piece would leave a near-empty list: it gets its own cover instead */}
            {rest.length === 1 && (
              <div className="max-md:hidden">
                <Featured article={rest[0]!} compact />
              </div>
            )}
            {rest.length > 1 && (
              <ol className="border-t-[1.5px] border-text max-md:hidden" data-reveal>
                {rest.map((a) => (
                  <li key={a.slug} className="border-b border-border">
                    <Link href={`/articles/${a.slug}`} className="group flex flex-col gap-2 py-4 no-underline md:py-6">
                      {a.topics[0] && <span className="hidden text-200 font-extrabold text-link md:block">{a.topics[0].name}</span>}
                      <h3 className="text-400 font-extrabold leading-snug text-text transition-colors group-hover:text-link md:text-500">{a.title}</h3>
                      <Meta article={a} short className="hidden md:flex" />
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : (
          <div className="card-v3 px-6 py-14 text-center" data-reveal>
            <p className="text-500 font-bold">{s.emptyTitle}</p>
            {s.emptyText && <p className="mx-auto mt-3 max-w-md text-300 leading-normal text-text-muted">{s.emptyText}</p>}
          </div>
        )}
      </Container>
    </section>
  )
}

function Featured({ article: a, compact = false }: { article: ArticleCardData; compact?: boolean }) {
  const topic = a.topics[0]
  return (
    <article data-reveal>
      <Link href={`/articles/${a.slug}`} className="group flex flex-col gap-4 no-underline">
        <div className={`relative ${compact ? 'aspect-[16/10]' : 'aspect-[3/2]'} overflow-hidden rounded-[1.4rem] shadow-[0_24px_48px_-28px_var(--ink-30)]`}>
          {a.coverImage ? (
            <Image
              src={a.coverImage}
              alt={coverAlt(a)}
              fill
              sizes={compact ? '(min-width: 1024px) 30rem, 92vw' : '(min-width: 1024px) 40rem, 92vw'}
              className="object-cover transition-transform duration-700 ease-brand group-hover:scale-[1.03]"
            />
          ) : (
            // no cover uploaded: the title, set large on the burgundy band
            <div className="tone-inverse bp-grid flex h-full flex-col justify-between bg-forest p-7 md:p-10">
              <p className="max-w-[90%] font-display text-[clamp(1.5rem,1rem+2vw,2.3rem)] font-bold leading-[1.6]">«{a.title}»</p>
              {topic && (
                <span className="flex items-center gap-3 text-300 text-text-muted">
                  <span aria-hidden className="h-[3px] w-11 rounded-full bg-gold" />
                  {topic.name}
                </span>
              )}
            </div>
          )}
        </div>
        {topic && <span className="mt-1 hidden text-200 font-extrabold text-link md:block">{topic.name}</span>}
        <h3 className={`text-500 font-extrabold leading-snug text-text transition-colors group-hover:text-link ${compact ? 'md:text-600' : 'md:text-700'}`}>{a.title}</h3>
        {a.excerpt && <p className="hidden line-clamp-3 text-400 leading-loose text-text-muted md:block">{a.excerpt}</p>}
        <Meta article={a} className="hidden md:flex" />
      </Link>
    </article>
  )
}

function Meta({ article: a, short = false, className = 'flex' }: { article: ArticleCardData; short?: boolean; className?: string }) {
  return (
    <p className={`${className} flex-wrap items-center gap-x-2 text-200 text-text-subtle`}>
      {a.publishedAt && <time dateTime={a.publishedAt.toISOString()}>{formatDate(a.publishedAt)}</time>}
      <span aria-hidden>·</span>
      <span>
        {faNum(a.readingMinutes)} دقیقه{short ? '' : ' مطالعه'}
      </span>
    </p>
  )
}
