import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import LinesExplorer from '@/components/map/LinesExplorer'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('linesPage')
  return { title: t('title'), description: t('subtitle') }
}

export default async function LinesPage() {
  const t = await getTranslations('linesPage')

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-2 text-3xl font-bold sm:text-4xl">{t('title')}</h1>
      <p className="mb-8 text-muted-foreground">{t('subtitle')}</p>
      {/* LinesExplorer reads ?line= from the URL, so it renders in the browser behind this boundary */}
      <Suspense fallback={<div className="h-[60vh] animate-pulse rounded-xl bg-muted lg:h-[70vh]" />}>
        <LinesExplorer />
      </Suspense>
    </div>
  )
}
