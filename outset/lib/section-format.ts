import { COMPACT_KINDS } from './constants'
import type { BulletStyle, EntryLayout, EntrySpacing, ResumeDocument, Section, SectionAlign } from '@/types/resume'

export type ResolvedLayout = 'entries' | 'list' | 'grid' | 'inline' | 'chips'

export interface ResolvedFormat {
  layout: ResolvedLayout
  align: SectionAlign
  headingAlign: 'left' | 'center' | 'right'
  entryLayout: EntryLayout
  bullet: BulletStyle
  gapScale: number
  showDates: boolean
  showLocation: boolean
}

const GAP_SCALE: Record<EntrySpacing, number> = { compact: 0.6, normal: 1, relaxed: 1.5 }

export function resolveFormat(section: Section, doc: ResumeDocument): ResolvedFormat {
  const format = section.format ?? {}
  const compactKind = COMPACT_KINDS.includes(section.kind)
  const chosen = format.layout && format.layout !== 'auto' ? format.layout : compactKind ? 'grid' : 'entries'
  return {
    layout: chosen,
    align: format.align ?? 'left',
    headingAlign: format.headingAlign ?? 'left',
    entryLayout: format.entryLayout ?? doc.style.entryLayout,
    bullet: format.bullet ?? doc.style.bullet,
    gapScale: GAP_SCALE[format.spacing ?? 'normal'],
    showDates: !format.hideDates,
    showLocation: !format.hideLocation
  }
}

export const splitList = (text: string) =>
  text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)

export const justify = (align: SectionAlign): 'flex-start' | 'center' | 'flex-end' =>
  align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'
