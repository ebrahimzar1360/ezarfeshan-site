import type { Metadata } from 'next'
import { Inline } from '@/components/cms/Inline'
import { ServicesPanels } from '@/components/site/services/ServicesPanels'
import { EmptyState } from '@/components/ui/EmptyState'
import { getSection } from '@/lib/cms/content'
import { cmsMetadata } from '@/lib/cms/metadata'
import { getServices } from '@/lib/content/services'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata('services.seo', '/services', 'خدمات')
}

/**
 * The services as picture panels on one screen (owner's pick, 1405/09): the
 * page had four text cards and read as dry. Now a line of heading and the
 * panels — each service's picture, its short name, and when opened the
 * problem struck through, one sentence, three labels and the request button
 * (ServicesPanels). The details and the form are in the request dialog.
 * Requests are stored as leads (source "services") and handled in
 * /admin/leads.
 *
 * Every word is the CMS's: services.band (the title; its lead is not shown),
 * services.items, services.labels and services.form. Prices are deliberately
 * "after the first meeting" — the site states no figure it cannot stand behind.
 */
export default async function ServicesPage() {
  const [band, services, labels, form] = await Promise.all([
    getSection('services.band'),
    getServices(),
    getSection('services.labels'),
    getSection('services.form'),
  ])

  return (
    <section className="svp tone-inverse tone-deep">
      <div className="svp-in">
        <div className="svp-head">
          <h1 className="svp-title">
            <Inline text={band.title} accentClass="text-gold-light" />
          </h1>
          {labels.hint && services.length > 1 && <p className="svp-hint">{labels.hint}</p>}
        </div>
        {services.length === 0 ? (
          <EmptyState title="خدمتی برای نمایش نیست" body="به‌زودی خدمات اینجا معرفی می‌شوند." />
        ) : (
          <ServicesPanels services={services} labels={labels} form={form} />
        )}
      </div>
    </section>
  )
}
