import type { ReactNode } from 'react'

interface InspectorProps {
  title: string
  subtitle?: string
  children: ReactNode
}

export function Inspector({ title, subtitle, children }: InspectorProps) {
  return (
    <aside className="flex w-[420px] shrink-0 flex-col border-r border-line bg-white">
      <div className="border-b border-line px-6 pb-4 pt-5">
        <h1 className="font-display text-[28px] leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">{children}</div>
    </aside>
  )
}
