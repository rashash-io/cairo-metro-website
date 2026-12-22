'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import StationPicker from './StationPicker'

type Props = {
  initialFrom?: string
  initialTo?: string
  onSearch: (from: string, to: string) => void
}

/** Origin/destination pickers, swap and submit. Shared by the home widget and the planner page. */
export default function PlannerForm({ initialFrom = '', initialTo = '', onSearch }: Props) {
  const t = useTranslations('planner')
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)

  function swap() {
    setFrom(to)
    setTo(from)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (from && to && from !== to) onSearch(from, to)
      }}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <StationPicker id="planner-from" label={t('from')} value={from} onChange={setFrom} exclude={to} icon={<CircleIcon className="size-4" />} />

        <button
          type="button"
          onClick={swap}
          aria-label={t('swap')}
          className="hidden self-end rounded-lg border border-border p-2.5 text-gray-500 transition-colors hover:border-brand hover:text-brand sm:block"
        >
          <SwapIcon />
        </button>

        <StationPicker id="planner-to" label={t('to')} value={to} onChange={setTo} exclude={from} icon={<LocationPinIcon className="size-4" />} />
      </div>

      {/* Mobile swap */}
      <button
        type="button"
        onClick={swap}
        className="flex items-center justify-center gap-2 rounded-lg border border-border py-2 text-sm text-gray-500 hover:border-brand hover:text-brand sm:hidden"
      >
        <SwapIcon />
        {t('swap')}
      </button>

      <button
        type="submit"
        disabled={!from || !to || from === to}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        <SearchIcon />
        {t('search')}
      </button>
    </form>
  )
}

function CircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2" fill="currentColor" />
    </svg>
  )
}

function LocationPinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.5C5.515 1.5 3.5 3.515 3.5 6c0 3.75 4.5 8.5 4.5 8.5S12.5 9.75 12.5 6c0-2.485-2.015-4.5-4.5-4.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="6" r="1.5" fill="currentColor" />
    </svg>
  )
}

function SwapIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 5h12M11 2l3 3-3 3M14 11H2M5 8l-3 3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.5 10.5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}
