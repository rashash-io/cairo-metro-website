'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslations, useLocale } from 'next-intl'
import { useState } from 'react'
import ThemeToggle from './ThemeToggle'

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
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const otherLocale = locale === 'ar' ? 'en' : 'ar'

  function switchLocale() {
    // Replace the locale prefix in the current pathname
    const withoutLocale = pathname.replace(new RegExp(`^/${locale}`), '') || '/'
    router.push(`/${otherLocale}${withoutLocale}`)
  }

  function localHref(path: string) {
    return `/${locale}${path}`
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[--color-border] bg-white/95 backdrop-blur-sm dark:bg-slate-900/95">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:rounded focus:bg-[--color-metro-blue] focus:px-3 focus:py-1.5 focus:text-sm focus:text-white"
      >
        {ta('skipToContent')}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link
          href={localHref('/')}
          className="flex shrink-0 items-center gap-2.5 font-semibold text-[--color-metro-blue]"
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
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-[--color-metro-blue-light] hover:text-[--color-metro-blue] dark:text-slate-300 dark:hover:text-[--color-metro-blue]"
            >
              {t(key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Dark mode toggle */}
          <ThemeToggle />

          {/* Language switch */}
          <button
            onClick={switchLocale}
            aria-label={locale === 'ar' ? ta('switchToEnglish') : ta('switchToArabic')}
            className="rounded-md border border-[--color-border] px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:border-[--color-metro-blue] hover:text-[--color-metro-blue] dark:text-slate-200"
          >
            {locale === 'ar' ? 'EN' : 'ع'}
          </button>

          {/* Mobile menu toggle */}
          <button
            aria-label={menuOpen ? ta('closeMenu') : ta('openMenu')}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            {menuOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-menu" className="border-t border-[--color-border] lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col px-4 py-3 gap-1">
            {NAV_ITEMS.map(({ key, href }) => (
              <Link
                key={key}
                href={localHref(href)}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-[--color-metro-blue-light] hover:text-[--color-metro-blue] dark:text-slate-200 dark:hover:text-[--color-metro-blue]"
              >
                {t(key)}
              </Link>
            ))}
          </nav>
        </div>
      )}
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
