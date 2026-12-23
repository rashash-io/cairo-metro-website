import { ShieldCheckIcon } from 'lucide-react'

/** Anti-fraud notice: applying is free and only happens on this site */
export default function FreeToApplyNotice({ text, className = '' }: { text: string; className?: string }) {
  return (
    <p className={`flex items-start gap-3 rounded-xl border border-alert-warning/40 bg-alert-warning-bg p-4 text-sm leading-relaxed ${className}`}>
      <ShieldCheckIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-alert-warning" />
      <span>{text}</span>
    </p>
  )
}
