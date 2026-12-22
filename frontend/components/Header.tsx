'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useTranslations, useLocale } from 'next-intl'
import { useState } from 'react'
import ThemeToggle from './ThemeToggle'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'

const NAV_ITEMS = [
  { key: 'lines', href: '/lines' },
  { key: 'planner', href: '/planner' },
  { key: 'fares', href: '/fares' },
  { key: 'alerts', href: '/alerts' },
  { key: 'news', href: '/news' },
  { key: 'careers', href: '/careers' },
] as const

export default function Header() {
  const t = useTranslations('nav')
  const ta = useTranslations('a11y')
  const locale = useLocale()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const otherLocale = locale === 'ar' ? 'en' : 'ar'

  function otherLocaleHref() {
    // Read at call time: usePathname() would block static prerendering of the header on dynamic routes
    const { pathname, search, hash } = window.location
    const withoutLocale = pathname.replace(new RegExp(`^/${locale}`), '') || '/'
    return `/${otherLocale}${withoutLocale === '/' ? '' : withoutLocale}${search}${hash}`
  }

  // Start loading the other-language page before the click so the switch is near-instant
  function prefetchOtherLocale() {
    router.prefetch(otherLocaleHref())
  }

  function switchLocale() {
    router.push(otherLocaleHref())
  }

  function localHref(path: string) {
    return `/${locale}${path}`
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white/95 backdrop-blur-sm dark:bg-neutral-900/95">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:rounded focus:bg-brand focus:px-3 focus:py-1.5 focus:text-sm focus:text-white"
      >
        {ta('skipToContent')}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link
          href={localHref('/')}
          className="flex shrink-0 items-center gap-2.5 font-semibold text-brand"
          aria-label="Cairo Metro home"
        >
          <Image
            src="/logo.webp"
            alt="Cairo Metro logo"
            width={40}
            height={40}
            className="shrink-0"
            priority
          />
          <span className="hidden text-base sm:inline">
            {locale === 'ar' ? 'مترو القاهرة' : 'Cairo Metro'}
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex lg:items-center lg:gap-1">
          {NAV_ITEMS.map(({ key, href }) => (
            <Link
              key={key}
              href={localHref(href)}
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-brand-light hover:text-brand dark:text-neutral-300 dark:hover:text-brand"
            >
              {t(key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Dark mode toggle */}
          {/* Desktop only: on small screens these live in the drawer */}
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />

            {/* Language switch */}
            <button
              onClick={switchLocale}
              onMouseEnter={prefetchOtherLocale}
              onFocus={prefetchOtherLocale}
              onTouchStart={prefetchOtherLocale}
              aria-label={locale === 'ar' ? ta('switchToEnglish') : ta('switchToArabic')}
              className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:border-brand hover:text-brand dark:text-neutral-200"
            >
              {locale === 'ar' ? 'EN' : 'ع'}
            </button>
          </div>

          {/* Mobile menu (shadcn Drawer) */}
          <Drawer
            open={menuOpen}
            onOpenChange={setMenuOpen}
            // Slide in from the side the menu button is on: right in English, left in Arabic
            direction={locale === 'ar' ? 'left' : 'right'}
          >
            <DrawerTrigger asChild>
              <button
                aria-label={ta('openMenu')}
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-800 lg:hidden"
              >
                <MenuIcon />
              </button>
            </DrawerTrigger>
            <DrawerContent className="lg:hidden" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
              <DrawerHeader className="flex-row items-center justify-between">
                <DrawerTitle>{t('menu')}</DrawerTitle>
                <DrawerClose
                  aria-label={ta('closeMenu')}
                  className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                >
                  <XIcon />
                </DrawerClose>
              </DrawerHeader>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
                {NAV_ITEMS.map(({ key, href }) => (
                  <Link
                    key={key}
                    href={localHref(href)}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium text-gray-700 hover:bg-brand-light hover:text-brand dark:text-neutral-200 dark:hover:text-brand"
                  >
                    {t(key)}
                  </Link>
                ))}
              </nav>

              <DrawerFooter className="gap-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-neutral-200">{t('theme')}</span>
                  <ThemeToggle />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-neutral-200">{t('language')}</span>
                  <button
                    onClick={() => {
                      // Close first: the drawer flips sides when the locale changes
                      setMenuOpen(false)
                      switchLocale()
                    }}
                    onTouchStart={prefetchOtherLocale}
                    onFocus={prefetchOtherLocale}
                    aria-label={locale === 'ar' ? ta('switchToEnglish') : ta('switchToArabic')}
                    lang={otherLocale}
                    className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:border-brand hover:text-brand dark:text-neutral-200"
                  >
                    {locale === 'ar' ? 'English' : 'العربية'}
                  </button>
                </div>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      </div>

    </header>
  )
}


function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
