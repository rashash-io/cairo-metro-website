import { useTranslations } from 'next-intl'
import Link from 'next/link'
import Image from 'next/image'
import { Suspense } from 'react'
import { io } from 'next/cache'

interface FooterProps {
  locale: string
}

async function CopyrightLine({ locale }: { locale: string }) {
  await io()
  const year = new Date().getFullYear()
  return (
    <>
      {locale === 'ar'
        ? `© ${year} هيئة مترو القاهرة. جميع الحقوق محفوظة.`
        : `© ${year} Cairo Metro Authority. All rights reserved.`}
    </>
  )
}

export default function Footer({ locale }: FooterProps) {
  const t = useTranslations('footer')

  function localHref(path: string) {
    return `/${locale}${path}`
  }

  return (
    <footer className="border-t border-[--color-border] bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="mb-3 flex items-center gap-2.5 text-white">
              <Image
                src="/logo.webp"
                alt="Cairo Metro logo"
                width={36}
                height={36}
                className="shrink-0"
              />
              <span className="font-semibold">
                {locale === 'ar' ? 'مترو القاهرة' : 'Cairo Metro'}
              </span>
            </div>
            <p className="text-sm text-gray-400">{t('tagline')}</p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {locale === 'ar' ? 'روابط سريعة' : 'Quick Links'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink href={localHref('/lines')} label={locale === 'ar' ? 'خطوط المترو' : 'Metro Lines'} /></li>
              <li><FooterLink href={localHref('/planner')} label={locale === 'ar' ? 'تخطيط الرحلة' : 'Route Planner'} /></li>
              <li><FooterLink href={localHref('/fares')} label={locale === 'ar' ? 'التعريفات' : 'Fares & Tickets'} /></li>
              <li><FooterLink href={localHref('/alerts')} label={locale === 'ar' ? 'تنبيهات الخدمة' : 'Service Alerts'} /></li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {locale === 'ar' ? 'معلومات' : 'Information'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink href={localHref('/news')} label={locale === 'ar' ? 'الأخبار' : 'News'} /></li>
              <li><FooterLink href={localHref('/careers')} label={locale === 'ar' ? 'الوظائف' : 'Careers'} /></li>
              <li><FooterLink href={localHref('/contact')} label={t('links.contact')} /></li>
              <li><FooterLink href={localHref('/about')} label={t('links.about')} /></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {locale === 'ar' ? 'قانوني' : 'Legal'}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><FooterLink href={localHref('/privacy')} label={t('links.privacy')} /></li>
              <li><FooterLink href={localHref('/accessibility')} label={t('links.accessibility')} /></li>
              <li><FooterLink href={localHref('/open-data')} label={t('links.openData')} /></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          <Suspense fallback="©">
            <CopyrightLine locale={locale} />
          </Suspense>
        </div>
      </div>
    </footer>
  )
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="transition-colors hover:text-white">
      {label}
    </Link>
  )
}

