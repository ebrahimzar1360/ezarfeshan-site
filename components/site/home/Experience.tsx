import Link from 'next/link'
import { CmsImage } from '@/components/cms/CmsImage'
import { Inline } from '@/components/cms/Inline'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { getSection } from '@/lib/cms/content'
import { fa, yearsSince } from '@/lib/content/bio'

/**
 * The experience strip (1405/09): one slim band between the services and the
 * projects — a small round portrait, one line, one link. It replaced a full
 * section (heading, paragraph, big photo) that repeated the header's «درباره
 * من» and the hero's photograph (owner: too much). On a phone the line is
 * dropped: only the portrait and the link (owner). On wide screens the strip
 * carries the owner's figures (CMS home.metrics, computed from start years) —
 * the separate figures section was folded in here (owner, 1405/09/17); the
 * line is the fallback when no figure is set. Copy: CMS home.experience.
 */
export async function Experience() {
  const [s, metrics] = await Promise.all([getSection('home.experience'), getSection('home.metrics')])
  if (!s.line && metrics.items.length === 0) return null

  return (
    <section className="-mt-6 pb-4 md:-mt-10 md:pb-6">
      <Container>
        <div
          data-reveal
          className="tone-inverse grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-4 rounded-2xl bg-forest px-5 py-4 md:grid-cols-[auto_1fr_auto] md:gap-x-6 md:px-7"
        >
          {s.image.src && (
            <CmsImage
              image={s.image}
              sizes="4rem"
              className="size-14 shrink-0 rounded-full object-cover object-top ring-2 ring-gold/70 md:size-16"
            />
          )}
          {metrics.items.length > 0 ? (
            // the owner's figures, each computed from its start year (CMS home.metrics)
            <dl className="hidden min-w-0 flex-wrap items-center gap-x-5 gap-y-2 md:flex lg:flex-nowrap">
              {metrics.items.map((m, i) => (
                <div key={`${m.label}-${i}`} className="flex items-baseline gap-2 whitespace-nowrap border-s border-border ps-5 first:border-0 first:ps-0">
                  <dd className="text-600 font-black leading-none text-gold-light lg:text-700">
                    <span dir="ltr" className="inline-block">
                      {fa(yearsSince(m.startYear))}+
                    </span>
                  </dd>
                  <dt className="text-300 text-text-muted">سال {m.label}</dt>
                </div>
              ))}
            </dl>
          ) : (
            <p className="hidden min-w-0 font-bold leading-relaxed md:block md:text-500">
              <Inline text={s.line} accentClass="text-gold-light" />
            </p>
          )}
          {s.button.label && s.button.href && (
            <Link
              href={s.button.href}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gold/60 px-4 py-2.5 text-300 font-bold text-gold-light no-underline transition-colors hover:bg-gold hover:text-forest-deep"
            >
              {s.button.label}
              <Icon name="arrow" />
            </Link>
          )}
        </div>
      </Container>
    </section>
  )
}
