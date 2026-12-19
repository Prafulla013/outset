'use client'

import { Icon, type IconName } from '@/components/ui/Icons'

export type View = 'home' | 'write' | 'templates' | 'style' | 'check'

const ITEMS: { id: View; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'write', label: 'Write', icon: 'pen' },
  { id: 'templates', label: 'Designs', icon: 'gallery' },
  { id: 'style', label: 'Style', icon: 'sliders' },
  { id: 'check', label: 'ATS check', icon: 'shield' }
]

export function Rail({ view, onView }: { view: View; onView: (view: View) => void }) {
  return (
    <nav aria-label="Main" className="flex w-[84px] shrink-0 flex-col items-center gap-1.5 bg-gradient-to-b from-[#1E3558] via-ink to-[#0E1830] py-5 text-white shadow-lift">
      <div className="mb-7 grid h-[54px] w-[54px] place-items-center rounded-xl bg-white shadow-card">
        <img src="/outset-mark.png" alt="Outset" className="h-9 w-auto" />
      </div>
      {ITEMS.map((item) => {
        const active = view === item.id
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onView(item.id)}
            className={`relative flex w-[68px] flex-col items-center gap-1.5 rounded-xl py-3 text-[11px] font-medium transition ${
              active ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white'
            }`}
          >
            {active && <span className="absolute -left-2 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r bg-gold" />}
            <Icon name={item.icon} size={21} />
            {item.label}
          </button>
        )
      })}
      <div className="mt-auto flex flex-col items-center gap-1.5 text-[10px] text-white/40">
        <Icon name="lock" size={16} />
        Local only
      </div>
    </nav>
  )
}
