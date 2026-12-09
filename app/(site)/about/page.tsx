import type { Metadata } from 'next'
import type { CSSProperties, ReactNode } from 'react'
import { CmsImage } from '@/components/cms/CmsImage'
import { Inline } from '@/components/cms/Inline'
import { Container } from '@/components/ui/Container'
import { getSection } from '@/lib/cms/content'
import { cmsMetadata } from '@/lib/cms/metadata'
import { fa, yearsSince } from '@/lib/content/bio'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('about.seo', '/about', 'درباره من')
}

/** Line icons for today's roles, 24×24, stroked in the current colour. */
const ROLE_PATHS = {
  shop: 'M3 9.5 4.6 4h14.8L21 9.5a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4.5 0 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 3 9.5M5 12v8h14v-8M10 20v-5h4v5',
  gear: 'M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  chess: 'M12 2.5v4M10 4.5h4M8.5 10a3.5 3.5 0 0 1 7 0c0 1.6-.8 2.6-1.5 3.5h-4c-.7-.9-1.5-1.9-1.5-3.5M9.5 13.5 8.5 19h7l-1-5.5M6.5 21.5h11',
  gym: 'M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11',
  ai: 'M8 8h8v8H8zM10 2.5v3M14 2.5v3M10 18.5v3M14 18.5v3M2.5 10h3M2.5 14h3M18.5 10h3M18.5 14h3',
  car: 'M4 16.5V12l2-5h12l2 5v4.5M4 16.5h16M4 16.5V19h3v-2.5M17 16.5V19h3v-2.5M7.5 13.5h.01M16.5 13.5h.01',
} as const
type RoleIcon = keyof typeof ROLE_PATHS

/** 'auto' (and anything saved before the field existed) reads the role's words. */
function roleIcon(icon: string, title: string): RoleIcon {
  if (icon in ROLE_PATHS) return icon as RoleIcon
  if (/شطرنج/.test(title)) return 'chess'
  if (/باشگاه|ورزش/.test(title)) return 'gym'
  if (/هوش|سیستم/.test(title)) return 'ai'
  if (/قطع/.test(title)) return 'gear'
  if (/نمایندگی/.test(title)) return 'shop'
  return 'car'
}

function Eyebrow({ children, onDark }: { children: ReactNode; onDark?: boolean }) {
  return (
    <p className={`flex items-center gap-2.5 text-200 font-bold ${onDark ? 'text-gold-light' : 'text-forest'}`}>
      <span aria-hidden className="h-0.5 w-4 rounded-full bg-gold" />
      {children}
    </p>
  )
}

/**
 * The whole page is one screen on a laptop or larger (owner, 1405/09/18): a
 * bento of five tiles sized by priority — the portrait with a short slogan and
 * the years badge, the road as bars, the turning point, today's roles, the
 * credentials. Phones stack the tiles in that order.
 *
 * Every figure is a duration computed from a start year the owner stated. No
 * outcome claims — none were supplied. All copy is the CMS's (about.*); the
 * chatbot reads the same sections, including the longer ones not shown here.
 */
export default async function AboutPage() {
  const [band, turning, path, roles, credentials] = await Promise.all([
    getSection('about.band'),
    getSection('about.turning'),
    getSection('about.path'),
    getSection('about.roles'),
    getSection('about.credentials'),
  ])

  // One bar per milestone, from its start year to today. Bars sit at the end
  // (today's) side, so a later start is a shorter bar — a timeline in RTL.
  const spans = path.milestones.map((m, i) => ({
    key: `${m.year}-${i}`,
    title: m.title,
    year: m.year,
    years: yearsSince(m.year),
  }))
  const longest = Math.max(0, ...spans.map((b) => b.years))
  const bars = longest > 0 ? spans.map((b) => ({ ...b, share: Math.max(4, (b.years / longest) * 100) })) : []
  const today = [path.todayTitle, path.todayBody].filter(Boolean).join(': ')

  return (
    <section className="pb-6 pt-4 md:pb-5">
      <Container className="grid gap-4 lg:max-w-[78rem] lg:px-6 lg:h-[calc(100svh-8.5rem)] lg:min-h-[34rem] lg:max-h-[52rem] lg:grid-cols-12 lg:grid-rows-2">
        {/* 1 — who: the portrait, the slogan, the years */}
        <div
          data-reveal
          className="tone-inverse relative min-h-[28rem] overflow-hidden rounded-[1.75rem] bg-forest-deep sm:min-h-[34rem] lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:min-h-0"
        >
          {band.portrait.src && (
            <CmsImage
              image={band.portrait}
              sizes="(min-width: 1024px) 34vw, 100vw"
              priority
              className="absolute inset-0 size-full object-cover object-top"
            />
          )}
          <span aria-hidden className="ab-id-shade absolute inset-0" />
          {longest > 0 && (
            <p className="absolute end-4 top-4 rounded-2xl bg-forest px-4 py-2.5 text-center shadow-[0_16px_32px_-16px_var(--ink-30)]">
              <span className="block text-600 font-black leading-none text-gold-light">{fa(longest)}+</span>
              {band.badgeLabel && <span className="mt-1 block text-200 text-text-muted">{band.badgeLabel}</span>}
            </p>
          )}
          <div className="absolute inset-x-6 bottom-6">
            <span aria-hidden className="block h-1 w-11 rounded-full bg-gold" />
            <h1 className="mt-3 text-500 font-extrabold leading-[1.7] text-text xl:text-600">
              <Inline text={band.title} accentClass="text-gold" />
            </h1>
          </div>
        </div>

        {/* 2 — the road, as bars */}
        {bars.length > 0 && (
          <figure
            data-reveal
            style={{ '--d': 1 } as CSSProperties}
            className="card-v3 flex flex-col p-6 lg:col-span-5 lg:col-start-5 lg:row-start-1 lg:px-6 lg:py-5 xl:p-7"
          >
            {band.chartLabel && <Eyebrow>{band.chartLabel}</Eyebrow>}
            {band.chartTitle && <h2 className="mt-1 text-500 font-extrabold xl:text-600">{band.chartTitle}</h2>}
            <ul className="mt-3 grid flex-1 content-evenly gap-2.5">
              {bars.map((b, i) => (
                <li key={b.key} style={{ '--d': i, '--w': `${b.share}%` } as CSSProperties}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-300 font-bold lg:text-200 xl:text-300">
                      {b.title} <span className="text-200 font-normal text-text-muted">از {fa(b.year)}</span>
                    </span>
                    <span className="flex-none text-400 font-black text-forest">
                      {fa(b.years)} <span className="text-200 font-bold text-text-muted">سال</span>
                    </span>
                  </div>
                  <span className="mt-1 flex h-2 justify-end overflow-hidden rounded-full bg-border">
                    <span className="ab-bar block h-full rounded-full bg-forest" />
                  </span>
                </li>
              ))}
            </ul>
            {today && (
              <p className="mt-3 flex items-center gap-2.5 border-t border-dashed lg:[@media(max-height:820px)]:hidden border-border-strong pt-2.5 text-200 font-bold">
                <span aria-hidden className="size-3 flex-none rounded-full bg-gold" />
                {today}
              </p>
            )}
            {band.chartNote && <figcaption className="sr-only">{band.chartNote}</figcaption>}
          </figure>
        )}

        {/* 3 — the turning point */}
        <div
          data-reveal
          style={{ '--d': 2 } as CSSProperties}
          className="tone-inverse relative flex min-h-[20rem] flex-col overflow-hidden rounded-[1.75rem] bg-forest-deep p-6 lg:col-span-5 lg:col-start-5 lg:row-start-2 lg:min-h-0 lg:p-7"
        >
          {turning.image.src && (
            <CmsImage
              image={turning.image}
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="ab-turn-img absolute inset-x-0 bottom-0 h-3/5 w-full object-cover"
            />
          )}
          <div className="relative">
            {turning.badge && <Eyebrow onDark>{turning.badge}</Eyebrow>}
            {(turning.lead || turning.struck) && (
              <p className="mt-4 text-300 text-text-muted md:text-400">
                {turning.lead}{' '}
                {turning.struck && <s className="ab-strike ms-1 text-text-subtle">{turning.struck}</s>}
              </p>
            )}
            {turning.emphasis && (
              <p className="mt-1 text-600 font-extrabold leading-[1.5] text-gold-light md:text-700">
                {turning.emphasis}
              </p>
            )}
          </div>
        </div>

        {/* 4 — today's roles */}
        {roles.items.length > 0 && (
          <div
            data-reveal
            style={{ '--d': 3 } as CSSProperties}
            className="card-v3 p-6 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:p-5 xl:p-6"
          >
            <Eyebrow>{roles.title}</Eyebrow>
            <ul className="mt-4 grid gap-3 lg:gap-2.5">
              {roles.items.map((r, i) => (
                <li key={`${r.title}-${i}`} className="flex items-center gap-3 text-300 font-bold leading-snug lg:text-200 xl:text-[0.9rem]">
                  <span aria-hidden className="grid size-8 flex-none place-items-center rounded-[0.65rem] bg-forest lg:size-7 xl:size-8">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4 fill-none stroke-gold-light"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d={ROLE_PATHS[roleIcon(r.icon, r.title)]} />
                    </svg>
                  </span>
                  {r.title}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 5 — credentials */}
        {credentials.items.length > 0 && (
          <div
            data-reveal
            style={{ '--d': 4 } as CSSProperties}
            className="card-v3 flex flex-col p-6 lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:p-5 xl:p-6"
          >
            {credentials.title && <Eyebrow>{credentials.title}</Eyebrow>}
            <ul className="mt-4 grid flex-1 grid-cols-2 gap-2.5">
              {credentials.items.map((c, i) => (
                <li
                  key={`${c.title}-${i}`}
                  className="flex flex-col items-center justify-center rounded-2xl bg-bg-band px-2 py-4 text-center"
                >
                  <span className="text-500 font-black text-forest" dir="auto">
                    {c.mark || c.title}
                  </span>
                  {(c.caption || c.note) && (
                    <span className="mt-1 text-200 text-text-muted">{c.caption || c.note}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  )
}
