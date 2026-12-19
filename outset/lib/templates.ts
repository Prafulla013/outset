import { FONT_STACKS } from './constants'
import type {
  BulletColor,
  BulletStyle,
  ContactStyle,
  EntryLayout,
  FontFamilyKey,
  HeaderLayout,
  HeadingStyle,
  HeadingTracking,
  HeadingWeight,
  NameCase,
  NameStyle,
  LayoutConfig,
  ResumeDocument,
  SeparatorStyle,
  PageBackground,
  SidebarTone,
  StyleConfig,
  Structure,
  TemplateCategory,
  TitleWeight,
  TypographyConfig
} from '@/types/resume'

export type GalleryFilter = 'all' | 'bw' | 'sidebar' | 'timeline' | TemplateCategory

export interface TemplatePreset {
  id: string
  name: string
  category: TemplateCategory
  style: Omit<StyleConfig, 'template'>
  typography: Partial<TypographyConfig>
  layout: Partial<LayoutConfig>
  tags: string[]
  summary: string
  mono: boolean
  sidebar: boolean
  timeline: boolean
}

interface Archetype {
  name: string
  category: TemplateCategory
  font: FontFamilyKey
  blurb: string
  colorways: string[]
  structure?: Structure
  sidebarTone?: SidebarTone
  entryLayout?: EntryLayout
  headerLayout?: HeaderLayout
  headerAlign?: 'left' | 'center'
  headingStyle: HeadingStyle
  headingCase: 'upper' | 'title'
  tracking?: HeadingTracking
  banner?: boolean
  inline?: boolean
  bullet?: BulletStyle
  sep?: SeparatorStyle
  icons?: boolean
  sectionIcons?: boolean
  background?: PageBackground
  fixedName?: string
  textColor?: string
  headingFont?: FontFamilyKey
  headingWeight?: HeadingWeight
  nameStyle?: NameStyle
  nameCase?: NameCase
  contactStyle?: ContactStyle
  titleWeight?: TitleWeight
  bulletColor?: BulletColor
  nameSize?: number
  body?: number
  head?: number
  gap?: number
  line?: number
  margin?: number
}

const COLORWAYS: Record<string, string> = {
  Noir: '#111111',
  Graphite: '#3A3F47',
  Navy: '#1E3A5F',
  Teal: '#1F6F73',
  Forest: '#14532D',
  Burgundy: '#7F1D1D',
  Terracotta: '#B4532F',
  Indigo: '#3F3FA0',
  Plum: '#6B2D5C',
  Amber: '#8A4B0F',
  Slate: '#334155',
  Ocean: '#0B5C86',
  Pewter: '#666666'
}

const MONO = new Set(['Noir', 'Graphite', 'Pewter'])

const SPECIAL_BASE = {
  category: 'special' as TemplateCategory,
  headerLayout: 'split' as HeaderLayout,
  headingStyle: 'tab' as HeadingStyle,
  headingCase: 'upper' as const,
  tracking: 'wide' as HeadingTracking,
  entryLayout: 'metaRight' as EntryLayout,
  nameStyle: 'split' as NameStyle,
  nameCase: 'upper' as NameCase,
  contactStyle: 'ledger' as ContactStyle,
  sectionIcons: false,
  titleWeight: 'regular' as TitleWeight,
  bulletColor: 'muted' as BulletColor,
  headingWeight: 'semibold' as HeadingWeight,
  icons: true,
  body: 10.5,
  head: 11,
  nameSize: 30,
  gap: 26,
  line: 1.5,
  margin: 0.6
}

const ARCHETYPES: Archetype[] = [
  { ...SPECIAL_BASE, name: 'Special One', fixedName: 'Special One', font: 'lato', headingFont: 'raleway', textColor: '#4A4A4A', blurb: 'Light and bold name, circled contact icons and a thick tab under each heading, in soft grey', colorways: ['Pewter'] },
  { ...SPECIAL_BASE, name: 'Special Two', fixedName: 'Special Two', font: 'inter', headingFont: 'montserrat', blurb: 'The Special layout in navy with Montserrat headings over Inter text', colorways: ['Navy'] },
  { ...SPECIAL_BASE, name: 'Special Three', fixedName: 'Special Three', font: 'lato', headingFont: 'playfair', blurb: 'The Special layout in burgundy with elegant Playfair headings', colorways: ['Burgundy'] },
  { ...SPECIAL_BASE, name: 'Special Four', fixedName: 'Special Four', font: 'plexsans', headingFont: 'poppins', blurb: 'The Special layout in teal with rounded Poppins headings and IBM Plex text', colorways: ['Teal'] },
  { ...SPECIAL_BASE, name: 'Special Five', fixedName: 'Special Five', font: 'lato', headingFont: 'lora', blurb: 'The Special layout in forest green with warm Lora headings', colorways: ['Forest'] },
  { ...SPECIAL_BASE, name: 'Special Six', fixedName: 'Special Six', font: 'lato', headingFont: 'raleway', headingWeight: 'bold', textColor: '#111111', blurb: 'The Special layout in pure black and white with bold Raleway headings', colorways: ['Noir'] },
  { name: 'Meridian', background: 'band', category: 'modern', font: 'inter', blurb: 'Letterhead header with contact details on the right and heavy overline section titles', headerLayout: 'split', headingStyle: 'overline', headingCase: 'upper', tracking: 'wide', icons: true, head: 10, colorways: ['Noir', 'Graphite', 'Navy', 'Teal', 'Terracotta'] },
  { name: 'Chancery', category: 'classic', font: 'baskerville', blurb: 'Centered masthead in Baskerville with wide-spaced capitals and hairline rules', headerAlign: 'center', headingStyle: 'rule', headingCase: 'upper', tracking: 'wide', head: 10, gap: 22, margin: 0.85, nameSize: 27, colorways: ['Noir', 'Graphite', 'Navy', 'Burgundy', 'Forest'] },
  { name: 'Scholar', background: 'paper', category: 'classic', font: 'garamond', blurb: 'Quiet Garamond layout with spaced capitals, no rules and generous leading', headingStyle: 'plain', headingCase: 'upper', tracking: 'wide', body: 11, head: 10.5, line: 1.45, gap: 22, margin: 0.9, nameSize: 28, sep: 'dot', colorways: ['Noir', 'Burgundy', 'Navy', 'Plum'] },
  { name: 'Ledger', category: 'simple', font: 'lato', blurb: 'Clean, no-nonsense Lato with ruled section titles and nothing to distract', headingStyle: 'rule', headingCase: 'title', head: 12, colorways: ['Noir', 'Graphite', 'Slate', 'Teal'] },
  { name: 'Quarterly', background: 'paper', category: 'classic', font: 'merriweather', blurb: 'Editorial serif with framed section titles and a centered masthead', headerAlign: 'center', headingStyle: 'double', headingCase: 'upper', tracking: 'wide', body: 9.5, head: 9.5, nameSize: 25, sep: 'dot', colorways: ['Noir', 'Navy', 'Forest', 'Burgundy'] },
  { name: 'Atelier', background: 'paper', category: 'creative', font: 'playfair', blurb: 'Large Playfair name over a centered header with delicate spaced section titles', headerAlign: 'center', headingStyle: 'plain', headingCase: 'upper', tracking: 'wide', nameSize: 34, head: 10, gap: 24, margin: 0.9, line: 1.45, sep: 'dot', colorways: ['Noir', 'Plum', 'Amber', 'Navy'] },
  { name: 'Vanguard', category: 'creative', font: 'montserrat', blurb: 'Full-width color banner header with bold side-marked sections', banner: true, headingStyle: 'side', headingCase: 'upper', body: 9.5, icons: true, nameSize: 28, colorways: ['Noir', 'Navy', 'Terracotta', 'Indigo', 'Teal'] },
  { name: 'Terminal', background: 'cool', category: 'modern', font: 'jetbrains', blurb: 'Monospaced and technical, with arrow bullets and side-marked headings', headingStyle: 'side', headingCase: 'upper', bullet: 'arrow', body: 9, head: 10, nameSize: 22, line: 1.45, colorways: ['Noir', 'Graphite', 'Forest', 'Indigo'] },
  { name: 'Hearth', background: 'paper', category: 'simple', font: 'lora', blurb: 'Warm Lora serif with the headline beside your name and soft ruled headings', inline: true, headingStyle: 'rule', headingCase: 'title', head: 13, colorways: ['Noir', 'Terracotta', 'Forest', 'Plum'] },
  { name: 'Timeline', background: 'cool', category: 'modern', font: 'inter', blurb: 'Dates run down a left column so your career reads like a timeline', entryLayout: 'dateLeft', headingStyle: 'rule', headingCase: 'title', head: 12, colorways: ['Noir', 'Graphite', 'Navy', 'Teal', 'Ocean'] },
  { name: 'Blueprint', background: 'cool', category: 'modern', font: 'plexsans', blurb: 'Technical date-column layout with a letterhead header and side-marked sections', entryLayout: 'dateLeft', headerLayout: 'split', headingStyle: 'side', headingCase: 'upper', icons: true, colorways: ['Noir', 'Ocean', 'Indigo', 'Forest'] },
  { name: 'Poster', background: 'edge', category: 'creative', font: 'poppins', blurb: 'Confident Poppins with tinted heading bars and a big inline name', inline: true, headingStyle: 'bar', headingCase: 'title', body: 9.5, nameSize: 30, icons: true, colorways: ['Noir', 'Terracotta', 'Indigo', 'Teal', 'Plum'] },
  { name: 'Northstar', category: 'modern', font: 'lato', blurb: 'Tinted left sidebar for contact and skills, main column for your story', structure: 'sidebar-left', sidebarTone: 'tint', headingStyle: 'rule', headingCase: 'upper', tracking: 'wide', head: 10, icons: true, margin: 0.6, colorways: ['Noir', 'Graphite', 'Navy', 'Teal', 'Terracotta', 'Forest'] },
  { name: 'Obsidian', category: 'creative', font: 'inter', blurb: 'Solid dark sidebar with white text and a clean main column', structure: 'sidebar-left', sidebarTone: 'dark', headingStyle: 'rule', headingCase: 'upper', tracking: 'wide', head: 10, icons: true, margin: 0.6, colorways: ['Noir', 'Navy', 'Forest', 'Burgundy', 'Teal'] },
  { name: 'Harbor', category: 'modern', font: 'plexsans', blurb: 'Right-hand tinted sidebar so your experience leads the page', structure: 'sidebar-right', sidebarTone: 'tint', headingStyle: 'side', headingCase: 'upper', head: 10, icons: true, margin: 0.6, colorways: ['Noir', 'Ocean', 'Indigo', 'Plum'] },
  { name: 'Heritage', category: 'classic', font: 'merriweather', blurb: 'Traditional serif with a white sidebar divided by a fine vertical rule', structure: 'sidebar-left', sidebarTone: 'none', headingStyle: 'rule', headingCase: 'upper', tracking: 'wide', body: 9, head: 9, nameSize: 24, margin: 0.6, colorways: ['Noir', 'Navy', 'Burgundy', 'Forest'] },
  { name: 'Regent', category: 'classic', font: 'lora', blurb: 'Dark serif sidebar for a distinguished, executive look', structure: 'sidebar-left', sidebarTone: 'dark', headingStyle: 'plain', headingCase: 'upper', tracking: 'wide', head: 10, margin: 0.6, colorways: ['Noir', 'Navy', 'Burgundy', 'Plum'] },
  { name: 'Pulse', category: 'creative', font: 'montserrat', blurb: 'Bold dark right sidebar with Montserrat headings', structure: 'sidebar-right', sidebarTone: 'dark', headingStyle: 'plain', headingCase: 'upper', tracking: 'wide', body: 9, head: 9.5, icons: true, margin: 0.6, colorways: ['Noir', 'Terracotta', 'Indigo', 'Teal'] },
  { name: 'Compass', category: 'modern', font: 'lato', blurb: 'Tinted sidebar combined with a dated timeline in the main column', structure: 'sidebar-left', sidebarTone: 'tint', entryLayout: 'dateLeft', headingStyle: 'overline', headingCase: 'upper', tracking: 'wide', head: 9.5, icons: true, margin: 0.6, colorways: ['Noir', 'Graphite', 'Navy', 'Teal'] },
  { name: 'Swiss', category: 'simple', font: 'sans', blurb: 'Minimal Helvetica with spaced capitals and a heavy overline, in pure black and white', headingStyle: 'overline', headingCase: 'upper', tracking: 'wide', head: 9.5, gap: 22, margin: 0.85, nameSize: 28, colorways: ['Noir', 'Graphite', 'Slate'] },
  { name: 'Typewriter', category: 'simple', font: 'mono', blurb: 'Classic Courier typewriter styling with slash separators', headingStyle: 'rule', headingCase: 'upper', body: 9.5, nameSize: 22, sep: 'slash', bullet: 'dash', colorways: ['Noir', 'Graphite'] },
  { name: 'Gazette', category: 'classic', font: 'serif', blurb: 'Times newspaper feel with framed headings, ideal for formal applications', headerAlign: 'center', headingStyle: 'double', headingCase: 'upper', tracking: 'wide', body: 10.5, nameSize: 27, colorways: ['Noir', 'Navy', 'Burgundy'] }
]

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

const HEADING_WORDS: Record<HeadingStyle, string[]> = {
  rule: ['underline', 'ruled'],
  plain: ['minimal', 'plain'],
  bar: ['tinted bar', 'highlight'],
  side: ['side accent', 'bold marker'],
  double: ['framed', 'double rule'],
  overline: ['overline', 'heavy rule'],
  tab: ['tab accent', 'short rule']
}

const build = (archetype: Archetype, colorway: string): TemplatePreset => {
  const accent = COLORWAYS[colorway]
  const mono = MONO.has(colorway)
  const structure = archetype.structure ?? 'single'
  const entryLayout = archetype.entryLayout ?? 'stacked'
  const icons = archetype.icons ?? false
  const banner = archetype.banner ?? false
  const margin = archetype.margin ?? 0.75
  const body = archetype.body ?? 10
  const fontLabel = FONT_STACKS[archetype.font].label

  return {
    id: slug(archetype.fixedName ?? `${archetype.name} ${colorway}`),
    name: archetype.fixedName ?? `${archetype.name} ${colorway}`,
    category: archetype.category,
    summary: archetype.blurb,
    mono,
    sidebar: structure !== 'single',
    timeline: entryLayout === 'dateLeft',
    tags: [
      archetype.category,
      ...(archetype.fixedName ? ['special', 'featured', 'signature', archetype.headingFont ?? ''] : []),
      colorway.toLowerCase(),
      fontLabel.toLowerCase(),
      ...(mono ? ['black and white', 'monochrome', 'grayscale'] : ['color']),
      ...(structure !== 'single' ? ['sidebar', 'two column'] : ['single column']),
      ...(entryLayout === 'dateLeft' ? ['timeline', 'date column'] : []),
      ...HEADING_WORDS[archetype.headingStyle],
      archetype.headerAlign === 'center' ? 'centered' : 'left aligned',
      ...(banner ? ['banner', 'color header'] : []),
      ...(icons ? ['icons'] : ['no icons']),
      ...(structure === 'single' && !banner ? ['ats friendly'] : []),
      ...(body <= 9.5 ? ['compact', 'dense'] : []),
      ...(archetype.background && archetype.background !== 'white' ? [`${archetype.background} background`] : []),
      ...(margin >= 0.85 ? ['airy', 'spacious'] : [])
    ],
    style: {
      headerAlign: archetype.headerAlign ?? 'left',
      headingCase: archetype.headingCase,
      headingStyle: archetype.headingStyle,
      headlineInline: archetype.inline ?? false,
      banner,
      bullet: archetype.bullet ?? 'disc',
      separator: archetype.sep ?? 'pipe',
      sectionIcons: archetype.sectionIcons ?? icons,
      contactIcons: icons,
      iconTone: mono || banner ? 'dark' : 'accent',
      iconWeight: 'regular',
      contactWeight: 'regular',
      headingWeight: archetype.headingWeight ?? 'bold',
      nameStyle: archetype.nameStyle ?? 'normal',
      nameCase: archetype.nameCase ?? 'normal',
      contactStyle: archetype.contactStyle ?? 'default',
      titleWeight: archetype.titleWeight ?? 'bold',
      bulletColor: archetype.bulletColor ?? 'text',
      structure,
      sidebarTone: archetype.sidebarTone ?? 'tint',
      entryLayout,
      headerLayout: archetype.headerLayout ?? 'stack',
      headingTracking: archetype.tracking ?? 'normal',
      pageBackground: archetype.background ?? 'white'
    },
    typography: {
      fontFamily: archetype.font,
      accentColor: accent,
      textColor: archetype.textColor ?? (mono ? '#111111' : '#1E2229'),
      headingFont: archetype.headingFont ?? 'same',
      bodySize: body,
      headingSize: archetype.head ?? 11,
      nameSize: archetype.nameSize ?? 26
    },
    layout: { sectionGap: archetype.gap ?? 20, lineHeight: archetype.line ?? 1.4, marginIn: margin }
  }
}

export const TEMPLATES: TemplatePreset[] = ARCHETYPES.flatMap((archetype) => archetype.colorways.map((colorway) => build(archetype, colorway)))

export const DEFAULT_TEMPLATE_ID = 'meridian-navy'

export const inFilter = (preset: TemplatePreset, filter: GalleryFilter) => {
  if (filter === 'all') return true
  if (filter === 'bw') return preset.mono
  if (filter === 'sidebar') return preset.sidebar
  if (filter === 'timeline') return preset.timeline
  return preset.category === filter
}

export const searchTemplates = (query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return TEMPLATES
  return TEMPLATES.filter((preset) => {
    const haystack = `${preset.name} ${preset.tags.join(' ')}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}

export function applyTemplate(doc: ResumeDocument, preset: TemplatePreset): ResumeDocument {
  return {
    ...doc,
    style: { ...preset.style, template: preset.id },
    typography: { ...doc.typography, ...preset.typography },
    layout: { ...doc.layout, ...preset.layout },
    header: undefined
  }
}
