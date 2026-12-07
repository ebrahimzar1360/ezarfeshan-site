import Link from 'next/link'
import { CmsImage } from '@/components/cms/CmsImage'
import { Inline } from '@/components/cms/Inline'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { getSection } from '@/lib/cms/content'

/**
 * The experience strip (1405/09): one slim band between the services and the
 * projects — a small round portrait, one line, one link. It replaced a full
 * section (heading, paragraph, big photo) that repeated the header's «درباره
 * من» and the hero's photograph (owner: too much). Copy: CMS home.experience.
 */
export async function Experience() {
  const s = await getSection('home.experience')
  if (!s.line) return null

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
          <p className="min-w-0 text-300 font-bold leading-relaxed md:text-500">
            <Inline text={s.line} accentClass="text-gold-light" />
          </p>
          {s.button.label && s.button.href && (
            <Link
              href={s.button.href}
              className="col-span-2 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border md:col-span-1 border-gold/60 px-4 py-2.5 text-300 font-bold text-gold-light no-underline transition-colors hover:bg-gold hover:text-forest-deep"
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
