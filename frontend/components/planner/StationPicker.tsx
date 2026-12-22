'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { METRO_LINES, linesAtStation, type Station } from '@/lib/metro-lines'
import { stationFilter } from '@/lib/station-search'

// Every station once, in line order
const ALL_STATIONS: Station[] = [
  ...new Map(METRO_LINES.flatMap((l) => l.stations).map((s) => [s.slug, s])).values(),
]
export const STATION_BY_SLUG = new Map(ALL_STATIONS.map((s) => [s.slug, s]))

type Props = {
  id: string
  label: string
  value: string
  onChange: (slug: string) => void
  /** A station that can't be picked (the other end of the trip) */
  exclude?: string
  icon?: React.ReactNode
}

export function LineBadges({ stationSlug }: { stationSlug: string }) {
  return (
    <span className="flex shrink-0 gap-1" aria-hidden="true">
      {linesAtStation(stationSlug).map((l) => (
        <span
          key={l.slug}
          className="flex size-5 items-center justify-center rounded-full text-[0.65rem] font-bold text-white"
          style={{ backgroundColor: l.colorHex }}
        >
          {l.number}
        </span>
      ))}
    </span>
  )
}

export default function StationPicker({ id, label, value, onChange, exclude, icon }: Props) {
  const t = useTranslations('planner')
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const name = (s: Station) => (locale === 'ar' ? s.nameAr : s.nameEn)
  const selected = STATION_BY_SLUG.get(value)

  return (
    <div className="flex-1">
      <label id={`${id}-label`} htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-neutral-200">
        {label}
      </label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-labelledby={`${id}-label`}
            className="flex w-full items-center gap-2 rounded-lg border border-border bg-background py-2.5 ps-3 pe-3 text-start text-sm focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
          >
            {icon && <span className="text-gray-400">{icon}</span>}
            <span className={`flex-1 truncate ${selected ? '' : 'text-muted-foreground'}`}>
              {selected ? name(selected) : t('selectStation')}
            </span>
            {selected && <LineBadges stationSlug={selected.slug} />}
          </button>
        </PopoverTrigger>
        <PopoverContent id={`${id}-list`} className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
          <Command filter={stationFilter}>
            <CommandInput placeholder={t('searchStation')} />
            <CommandList>
              <CommandEmpty>{t('noStation')}</CommandEmpty>
              {METRO_LINES.map((line) => (
                <CommandGroup key={line.slug} heading={locale === 'ar' ? line.nameAr : line.nameEn}>
                  {line.stations
                    .filter((s) => s.slug !== exclude)
                    .map((s) => (
                      <CommandItem
                        // Interchanges appear under each of their lines, so the value must be unique
                        key={`${line.slug}-${s.slug}`}
                        value={`${line.slug}:${s.slug}`}
                        keywords={[s.nameEn, s.nameAr, s.slug]}
                        onSelect={() => {
                          onChange(s.slug)
                          setOpen(false)
                        }}
                        data-checked={s.slug === value}
                      >
                        <span className="flex-1">{name(s)}</span>
                        <LineBadges stationSlug={s.slug} />
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
