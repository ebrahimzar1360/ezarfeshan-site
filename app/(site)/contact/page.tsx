import type { Metadata } from 'next'
import Image from 'next/image'
import { Inline } from '@/components/cms/Inline'
import { ContactForm } from '@/components/site/ContactForm'
import { Icon } from '@/components/ui/Icon'
import { getSection } from '@/lib/cms/content'
import { cmsMetadata } from '@/lib/cms/metadata'
import { PHOTOS } from '@/lib/content/photos'
import { getChannels, getIdentity } from '@/lib/cms/site'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('contact.seo', '/contact', 'تماس')
}

/**
 * Two halves on one screen (owner's pick, 1405/09): on the start side the
 * desk portrait on the dark burgundy ground with the title, one line and the
 * four channels; on the other side the form on paper. No telephone and no
 * street address — removed at the owner's request (1405/07/24). A channel
 * shows its `short` text when it has one (a long URL does not fit a tile).
 * Phones stack the halves, and keep type off the picture (owner): a small
 * round portrait beside the title, the channels as four icons. Copy, channels and form labels are the CMS's.
 */
export default async function ContactPage() {
  const [page, form, channels, identity] = await Promise.all([
    getSection('contact.page'),
    getSection('contact.form'),
    getChannels(),
    getIdentity(),
  ])
  const photo = PHOTOS.homeHero

  return (
    <div className="ct">
      <section className="ct-side tone-inverse" aria-labelledby="contact-title">
        <Image src={photo.src} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="ct-photo" />
        <div className="ct-side-in">
          <Image src={identity.portrait.src || photo.src} alt="" width={160} height={160} className="ct-avatar" />
          <h1 id="contact-title" className="ct-title">
            <Inline text={page.title} accentClass="text-gold-light" />
          </h1>
          {page.lead && (
            <p className="ct-lead">
              <Inline text={page.lead} accentClass="text-gold-light" />
            </p>
          )}
          {channels.length > 0 && (
            <ul className="ct-channels" aria-label={page.channelsTitle || undefined}>
              {channels.map((c) => {
                const text = c.short || c.value
                return (
                  <li key={`${c.label}-${c.href}`}>
                    <a
                      href={c.href}
                      {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="ct-channel"
                    >
                      <span aria-hidden className="ct-icon">
                        <Icon name={c.icon} />
                      </span>
                      <span className="min-w-0">
                        <span className="ct-label">{c.label}</span>
                        <span className={`ct-value ${c.short ? '' : c.latin ? 'latin' : ''}`}>{text}</span>
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="ct-form" aria-labelledby="form-title">
        <div className="ct-form-in">
          <h2 id="form-title" className="text-600 font-extrabold">
            {page.formTitle}
          </h2>
          {page.formIntro && <p className="mt-2 text-300 text-text-muted">{page.formIntro}</p>}
          <div className="mt-6">
            <ContactForm copy={form} />
          </div>
        </div>
      </section>
    </div>
  )
}
