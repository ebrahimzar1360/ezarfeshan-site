'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { FormField, Honeypot, inputClass, textareaClass } from '@/components/ui/FormField'
import { Icon } from '@/components/ui/Icon'
import type { Service } from '@/lib/content/services'
import { serviceRequestSchema } from '@/lib/validation'
import type { ServiceLabels } from './ServicesPanels'

export type ServiceFormCopy = {
  title: string
  serviceLabel: string
  nameLabel: string
  businessLabel: string
  phoneLabel: string
  phonePlaceholder: string
  emailLabel: string
  needLabel: string
  needPlaceholder: string
  privacy: string
  submit: string
  success: string
  networkError: string
  close: string
}

type FormIn = z.input<typeof serviceRequestSchema>
type FormOut = z.output<typeof serviceRequestSchema>
type Status = 'idle' | 'sending' | 'sent' | 'error'

/**
 * The request form inside the /services dialog. The service is fixed by the
 * panel that opened it: shown read-only, sent as its slug, with its details
 * (audience, problem, outputs, time, price) under a fold — the panels show
 * only a sentence, and this is where someone deciding reads the rest.
 * Validated here for the message (the same zod schema as the server) and
 * again on the server for the protection — rate limit, honeypot, the slug
 * against the CMS list.
 *
 * A failed request keeps everything typed; field errors the server returns are
 * put back on their fields.
 */
export function ServiceRequestForm({
  service,
  copy,
  labels,
  onClose,
}: {
  service: Service
  copy: ServiceFormCopy
  labels: ServiceLabels
  onClose: () => void
}) {
  const [status, setStatus] = useState<Status>('idle')
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: { service: service.slug },
  })

  async function onSubmit(values: FormOut) {
    setStatus('sending')
    setServerError(null)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const body = await res.json().catch(() => null)
      if (!res.ok || !body?.ok) {
        const fields: Record<string, string> = body?.error?.fields ?? {}
        for (const [name, message] of Object.entries(fields)) {
          if (name in values) setError(name as keyof FormIn, { message })
        }
        setServerError(body?.error?.message ?? copy.networkError)
        setStatus('error')
        return
      }
      setStatus('sent')
    } catch {
      setServerError(copy.networkError)
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="mt-6 rounded-xl bg-bg-sunken px-6 py-10 text-center">
        <span aria-hidden className="mx-auto mb-5 grid size-12 place-items-center rounded-full bg-forest text-500 text-paper">
          <Icon name="check" />
        </span>
        <p className="mx-auto max-w-[26rem] text-400 font-bold leading-prose text-text">{copy.success}</p>
        <Button type="button" variant="outline" className="mt-7" onClick={onClose}>
          {copy.close}
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative -mx-6 mt-5 min-h-0 overflow-y-auto px-6 pb-1">
      <Honeypot register={register('website')} />
      <input type="hidden" {...register('service')} />

      <div className="space-y-5">
        <div>
          <p className="mb-2 text-300 font-bold text-text">{copy.serviceLabel}</p>
          <p className="flex items-center gap-3 rounded-md border border-border bg-bg-sunken px-4 py-3 text-300 font-bold text-forest dark:text-text">
            <span aria-hidden className="h-5 w-1 shrink-0 rounded-full bg-gold" />
            {service.title}
          </p>
          {errors.service?.message && (
            <p role="alert" className="mt-2 text-200 text-text">
              <Icon name="alert" className="me-1" />
              {errors.service.message}
            </p>
          )}
          <ServiceDetails service={service} labels={labels} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="sr-name" label={copy.nameLabel} required error={errors.name?.message}>
            <input
              id="sr-name"
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
              className={inputClass}
              {...register('name')}
            />
          </FormField>
          <FormField id="sr-business" label={copy.businessLabel} error={errors.business?.message}>
            <input
              id="sr-business"
              autoComplete="organization"
              aria-invalid={errors.business ? true : undefined}
              className={inputClass}
              {...register('business')}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="sr-phone" label={copy.phoneLabel} required error={errors.phone?.message}>
            <input
              id="sr-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder={copy.phonePlaceholder}
              aria-invalid={errors.phone ? true : undefined}
              className={`${inputClass} text-end`}
              {...register('phone')}
            />
          </FormField>
          <FormField id="sr-email" label={copy.emailLabel} required error={errors.email?.message}>
            <input
              id="sr-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              placeholder="name@example.com"
              aria-invalid={errors.email ? true : undefined}
              className={`${inputClass} latin text-end`}
              {...register('email')}
            />
          </FormField>
        </div>

        <FormField id="sr-need" label={copy.needLabel} required error={errors.need?.message}>
          <textarea
            id="sr-need"
            rows={4}
            placeholder={copy.needPlaceholder}
            aria-invalid={errors.need ? true : undefined}
            className={`${textareaClass} min-h-32`}
            {...register('need')}
          />
        </FormField>

        <p className="rounded-md bg-bg-sunken px-4 py-3 text-200 leading-normal text-text-muted">{copy.privacy}</p>

        {serverError && (
          <p role="alert" className="text-300 font-medium text-text">
            <Icon name="alert" className="me-1.5" />
            {serverError}
          </p>
        )}

        <Button type="submit" variant="brand" size="lg" loading={status === 'sending'} className="w-full">
          {copy.submit}
          <Icon name="arrow" />
        </Button>
      </div>
    </form>
  )
}

/** what the service is, folded: open it to read before asking */
function ServiceDetails({ service: s, labels }: { service: Service; labels: ServiceLabels }) {
  const facts = [
    { label: labels.audience, value: s.audience },
    { label: labels.problem, value: s.problem },
    { label: labels.duration, value: s.duration },
    { label: labels.price, value: s.price },
  ].filter((f) => f.value)
  if (facts.length === 0 && s.outputs.length === 0) return null
  return (
    <details className="group mt-2 rounded-md border border-border">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-200 font-bold text-text-muted [&::-webkit-details-marker]:hidden">
        {labels.details}
        <Icon name="chevronDown" className="transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="space-y-4 border-t border-border px-4 pb-4 pt-3.5 text-200 leading-normal">
        {s.outputs.length > 0 && (
          <div>
            {s.outputsLabel && <p className="font-bold text-text-subtle">{s.outputsLabel}</p>}
            <ul className="mt-2 space-y-1.5">
              {s.outputs.map((o) => (
                <li key={o} className="flex gap-2.5 text-text">
                  <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-forest text-[0.6rem] text-paper">
                    <Icon name="check" />
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </div>
        )}
        {facts.length > 0 && (
          <dl className="grid gap-2">
            {facts.map((f) => (
              <div key={f.label} className="flex gap-2">
                <dt className="shrink-0 text-text-subtle">{f.label}:</dt>
                <dd className="text-text">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </details>
  )
}
