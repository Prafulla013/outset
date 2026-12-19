'use client'

import type { ReactNode } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Icon, kindIcon, type IconName } from '@/components/ui/Icons'
import type { Section } from '@/types/resume'

interface RowProps {
  icon: IconName
  title: string
  subtitle: string
  onOpen: () => void
  handle?: ReactNode
  onUp?: () => void
  onDown?: () => void
}

export function Row({ icon, title, subtitle, onOpen, handle, onUp, onDown }: RowProps) {
  return (
    <div className="group flex items-center gap-1 rounded-xl border border-line bg-white py-1 pl-1 pr-2 transition hover:border-brand/40 hover:shadow-card">
      {handle ?? <span className="w-9" />}
      {(onUp || onDown) && (
        <span className="flex shrink-0 flex-col">
          <button
            type="button"
            aria-label={`Move ${title} up`}
            disabled={!onUp}
            onClick={onUp}
            className="grid h-6 w-7 place-items-center rounded-md text-ink/50 transition hover:bg-brand-soft hover:text-brand disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ink/50"
          >
            <Icon name="up" size={15} />
          </button>
          <button
            type="button"
            aria-label={`Move ${title} down`}
            disabled={!onDown}
            onClick={onDown}
            className="grid h-6 w-7 place-items-center rounded-md text-ink/50 transition hover:bg-brand-soft hover:text-brand disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-ink/50"
          >
            <Icon name="down" size={15} />
          </button>
        </span>
      )}
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 py-2 text-left">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
          <Icon name={icon} size={19} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{title || 'Untitled section'}</span>
          <span className="block truncate text-xs text-ink/50">{subtitle}</span>
        </span>
        <Icon name="chevronRight" size={18} className="text-ink/30 transition group-hover:translate-x-0.5 group-hover:text-brand" />
      </button>
    </div>
  )
}

export function SectionRow({ section, onOpen, onUp, onDown }: { section: Section; onOpen: () => void; onUp?: () => void; onDown?: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: section.id })
  const words = section.text.trim().split(/\s+/).filter(Boolean).length
  const subtitle = section.kind === 'summary' ? `${words} words` : `${section.items.length} ${section.items.length === 1 ? 'entry' : 'entries'}`

  const handle = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      aria-label={`Reorder ${section.heading}`}
      className="grid h-14 w-9 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-ink/40 transition hover:bg-brand-soft hover:text-brand active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <Icon name="grip" size={18} />
    </button>
  )

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1, position: 'relative', zIndex: isDragging ? 10 : undefined }}>
      <Row icon={kindIcon(section.kind)} title={section.heading} subtitle={subtitle} onOpen={onOpen} handle={handle} onUp={onUp} onDown={onDown} />
    </div>
  )
}
