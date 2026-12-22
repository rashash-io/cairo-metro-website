'use client'

import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocale } from 'next-intl'

function resolveDark() {
  const saved = localStorage.getItem('theme')
  if (saved) return saved === 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(false)
  const locale = useLocale()

  useLayoutEffect(() => {
    // Switching locale re-renders <html> and React resets its className,
    // dropping the `dark` class. Re-apply the saved theme after every locale change.
    const isDark = resolveDark()
    document.documentElement.classList.toggle('dark', isDark)
    setDark(isDark)
  }, [locale])

  function toggle() {
    const next = !dark
    const apply = () => {
      flushSync(() => setDark(next))
      document.documentElement.classList.toggle('dark', next)
      localStorage.setItem('theme', next ? 'dark' : 'light')
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduceMotion) {
      apply()
      return
    }

    // Blur crossfade between themes (styles in globals.css)
    document.documentElement.setAttribute('data-transition', 'blur-fast')
    const transition = document.startViewTransition(apply)
    transition.finished.finally(() => {
      document.documentElement.removeAttribute('data-transition')
    })
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="rounded-md border border-border p-1.5 text-gray-500 transition-colors hover:border-brand hover:text-brand dark:text-neutral-400 dark:hover:text-brand"
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
