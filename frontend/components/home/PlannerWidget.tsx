'use client'

import { useTranslations, useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import PlannerForm from '@/components/planner/PlannerForm'

export default function PlannerWidget() {
  const t = useTranslations('home.planner')
  const locale = useLocale()
  const router = useRouter()

  return (
    <div className="w-full rounded-2xl bg-white p-5 text-gray-900 shadow-lg ring-1 ring-black/5 sm:p-6 dark:bg-neutral-900 dark:text-neutral-100">
      <h2 className="mb-4 text-lg font-semibold">{t('title')}</h2>
      <PlannerForm onSearch={(from, to) => router.push(`/${locale}/planner?from=${from}&to=${to}`)} />
    </div>
  )
}
