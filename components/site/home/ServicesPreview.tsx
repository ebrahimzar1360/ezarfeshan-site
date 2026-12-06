import { Inline } from '@/components/cms/Inline'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { getSection } from '@/lib/cms/content'
import { getServices } from '@/lib/content/services'
import { ServicesMap } from './ServicesMap'

/**
 * The homepage's services (1405/09): the services as destinations on a map,
 * with the AI assistant to help choose (ServicesMap). Each service's button
 * opens its request form (/services?service=slug — ServicesBoard opens it on
 * arrival). Copy: home.services; the services themselves: services.items.
 */
export async function ServicesPreview() {
  const [s, services] = await Promise.all([getSection('home.services'), getServices()])
  if (s.hidden || services.length === 0) return null

  return (
    <section className="py-16 md:py-24">
      <Container>
        <header className="mb-4 flex flex-wrap items-end justify-between gap-5 md:mb-8" data-reveal>
          <div>
            <h2 className="text-700 font-extrabold md:text-800">
              <Inline text={s.title} />
            </h2>
            <span aria-hidden className="mt-5 block h-1 w-14 rounded-full bg-gold" />
            {s.text && <p className="mt-6 max-w-[38rem] text-400 leading-prose text-text-muted">{s.text}</p>}
          </div>
          {s.button.label && s.button.href && (
            <Button href={s.button.href} variant="outline">
              {s.button.label}
              <Icon name="arrow" />
            </Button>
          )}
        </header>

        <ServicesMap
          services={services.map((v) => ({
            slug: v.slug,
            title: v.title,
            kind: v.kind,
            problem: v.problem,
            outputs: [...v.outputs],
            button: v.button,
          }))}
          assistant={{
            title: s.assistantTitle,
            text: s.assistantText,
            questions: s.questions
              .split('\n')
              .map((q) => q.trim())
              .filter(Boolean),
            askLabel: s.askLabel,
          }}
        />
      </Container>
    </section>
  )
}
