import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/ui/Logo'
import { getIdentity, getMainNav } from '@/lib/cms/site'
import { HeaderTone } from './HeaderTone'
import { MobileNav } from './MobileNav'
import { NavLinks } from './NavLinks'
import { SoundToggle } from './SoundToggle'

/**
 * Glass header (1405/09): a floating, rounded bar of frosted glass. On a page
 * that opens with a dark band (the home hero, the inner-page PageBand) it
 * floats over that band; elsewhere it keeps its own strip of page ground.
 * HeaderTone switches it between dark glass (over `.tone-inverse` sections)
 * and light glass as the page scrolls under it. Styles: § GLASS HEADER in
 * globals.css. Links and the button come from the CMS (nav.main); an empty
 * button label hides it.
 */
export async function Header() {
  const [nav, identity] = await Promise.all([getMainNav(), getIdentity()])
  const cta = nav.cta.label && nav.cta.href ? nav.cta : null

  return (
    <header className="site-header sticky top-0 z-50 px-3 py-3.5 sm:px-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-10 focus:rounded-md focus:bg-bg-raised focus:px-4 focus:py-2 focus:text-300"
      >
        پرش به محتوا
      </a>

      <div className="glass-bar mx-auto flex h-[4.25rem] max-w-(--container-page) items-center justify-between gap-6 rounded-[1.25rem] ps-3 pe-3 text-text sm:ps-5 sm:pe-4">
        <Logo name={identity.name} />

        <NavLinks items={nav.items} />

        <div className="flex items-center gap-2">
          <SoundToggle />
          {cta && (
            <Link
              href={cta.href}
              className="header-cta hidden h-11 items-center gap-2 rounded-lg bg-forest px-5 text-300 font-bold text-paper no-underline transition-colors duration-150 hover:bg-emerald hover:text-paper md:inline-flex"
            >
              {cta.label}
              <Icon name="arrow" className="text-400" />
            </Link>
          )}
          <MobileNav items={nav.items} cta={cta} title={nav.mobileTitle} />
        </div>
      </div>
      <HeaderTone />
    </header>
  )
}
