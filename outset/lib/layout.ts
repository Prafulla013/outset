import { tint } from './color'
import type { ResumeDocument, Section } from '@/types/resume'

export const SIDEBAR_RATIO = 0.31

export const pageColor = (doc: ResumeDocument) => {
  switch (doc.style.pageBackground) {
    case 'paper':
      return '#FBF8F2'
    case 'cool':
      return '#F5F8FC'
    case 'tint':
      return tint(doc.typography.accentColor, 0.95)
    default:
      return '#FFFFFF'
  }
}

const SIDE_KINDS: Section['kind'][] = ['skills', 'languages', 'courses']
const SIDE_NAMES = /certif|licen|interest|hobb|referen/i

export const placementOf = (section: Section): 'main' | 'side' => {
  if (section.placement) return section.placement
  if (SIDE_KINDS.includes(section.kind)) return 'side'
  if (section.kind === 'custom' && SIDE_NAMES.test(section.heading)) return 'side'
  return 'main'
}

export const mutedColor = (doc: ResumeDocument) => tint(doc.typography.textColor, 0.42)

export const longLocation = (location: string) => !/\s/.test(location) && location.length > 12

export function pdfMetrics(doc: ResumeDocument) {
  const a4 = doc.layout.pageSize === 'A4'
  const pageWidth = a4 ? 595.28 : 612
  const pageHeight = a4 ? 841.89 : 792
  const margin = doc.layout.marginIn * 72
  return {
    pageWidth,
    pageHeight,
    margin,
    sideWidth: pageWidth * SIDEBAR_RATIO,
    sidePad: Math.max(16, margin * 0.55)
  }
}

export const hasSidebar = (doc: ResumeDocument) => doc.style.structure !== 'single'

export const splitSections = (doc: ResumeDocument) => {
  if (!hasSidebar(doc)) return { main: doc.sections, side: [] as Section[] }
  return {
    main: doc.sections.filter((section) => placementOf(section) === 'main'),
    side: doc.sections.filter((section) => placementOf(section) === 'side')
  }
}

export interface SidebarTheme {
  background: string
  text: string
  heading: string
  rule: string
  icon: string
  muted: string
  dark: boolean
}

export function sidebarTheme(doc: ResumeDocument): SidebarTheme {
  const { typography, style } = doc
  const accent = typography.accentColor
  if (style.sidebarTone === 'dark') {
    return { background: accent, text: '#FFFFFF', heading: '#FFFFFF', rule: tint(accent, 0.5), icon: '#FFFFFF', muted: tint(accent, 0.8), dark: true }
  }
  if (style.sidebarTone === 'tint') {
    return { background: tint(accent, 0.91), text: typography.textColor, heading: accent, rule: accent, icon: accent, muted: '#5B6573', dark: false }
  }
  return { background: pageColor(doc), text: typography.textColor, heading: accent, rule: tint(accent, 0.55), icon: accent, muted: '#5B6573', dark: false }
}
