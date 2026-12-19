import { WEB_FONTS } from './font-files'
import type { ColumnPreset, FontFamilyKey, PageSize, SectionKind } from '@/types/resume'

export const PAGE_PX: Record<PageSize, { width: number; height: number }> = {
  A4: { width: 794, height: 1123 },
  Letter: { width: 816, height: 1056 }
}

export const PAGE_TWIPS: Record<PageSize, { width: number; height: number }> = {
  A4: { width: 11906, height: 16838 },
  Letter: { width: 12240, height: 15840 }
}

export const COLUMN_PRESETS: Record<ColumnPreset, { label: string; weights: number[] }> = {
  '1': { label: 'Single column', weights: [1] },
  '2': { label: 'Two equal columns', weights: [1, 1] },
  '3': { label: 'Three equal columns', weights: [1, 1, 1] },
  '60-40': { label: 'Split 60 / 40', weights: [6, 4] },
  '70-30': { label: 'Split 70 / 30', weights: [7, 3] },
  '80-20': { label: 'Split 80 / 20', weights: [8, 2] }
}

export const SEPARATORS = { pipe: '  |  ', dot: '  •  ', slash: '  /  ' } as const

export const BULLET_CHARS = { disc: '•', dash: '–', arrow: '›', none: '' } as const

export const entryGap = (sectionGap: number) => Math.max(10, Math.round(sectionGap * 0.6))

export const columnTemplate = (preset: ColumnPreset) =>
  COLUMN_PRESETS[preset].weights.map((weight) => `${weight}fr`).join(' ')

const standardFonts = {
  sans: { label: 'Helvetica', css: 'Helvetica, Arial, sans-serif', pdf: 'Helvetica', pdfBold: 'Helvetica-Bold', pdfItalic: 'Helvetica-Oblique', docx: 'Arial' },
  serif: { label: 'Times', css: '"Times New Roman", Times, serif', pdf: 'Times-Roman', pdfBold: 'Times-Bold', pdfItalic: 'Times-Italic', docx: 'Times New Roman' },
  mono: { label: 'Courier', css: '"Courier New", Courier, monospace', pdf: 'Courier', pdfBold: 'Courier-Bold', pdfItalic: 'Courier-Oblique', docx: 'Courier New' }
}

export interface FontStack {
  label: string
  css: string
  pdf: string
  pdfBold: string
  pdfItalic: string
  pdfLight?: string
  pdfSemi?: string
  docx: string
}

const webStacks = Object.fromEntries(
  WEB_FONTS.map((font) => [
    font.key,
    {
      label: font.label,
      css: `'${font.family}', ${font.generic === 'serif' ? 'Georgia, serif' : font.generic === 'monospace' ? '"Courier New", monospace' : 'Helvetica, Arial, sans-serif'}`,
      pdf: font.family,
      pdfBold: `${font.family} Bold`,
      pdfItalic: `${font.family} Italic`,
      pdfLight: font.light ? `${font.family} Light` : undefined,
      pdfSemi: font.semibold ? `${font.family} SemiBold` : undefined,
      docx: font.family
    }
  ])
)

export const FONT_STACKS = { ...standardFonts, ...webStacks } as Record<FontFamilyKey, FontStack>

export const SECTION_KINDS: { value: SectionKind; label: string }[] = [
  { value: 'summary', label: 'Summary' },
  { value: 'experience', label: 'Experience' },
  { value: 'education', label: 'Education' },
  { value: 'skills', label: 'Skills' },
  { value: 'projects', label: 'Key Projects' },
  { value: 'courses', label: 'Courses' },
  { value: 'languages', label: 'Languages' },
  { value: 'custom', label: 'Custom' }
]

export const COMPACT_KINDS: SectionKind[] = ['skills', 'languages']

export const ITEM_LABELS: Record<SectionKind, { title: string; subtitle: string }> = {
  summary: { title: 'Title', subtitle: 'Details' },
  experience: { title: 'Job title', subtitle: 'Employer' },
  education: { title: 'Degree', subtitle: 'School' },
  skills: { title: 'Category', subtitle: 'Skills, separated by commas' },
  projects: { title: 'Project', subtitle: 'Description or stack' },
  courses: { title: 'Course', subtitle: 'Provider' },
  languages: { title: 'Language', subtitle: 'Level' },
  custom: { title: 'Title', subtitle: 'Details' }
}

export const STANDARD_HEADINGS = new Set([
  'summary',
  'professional summary',
  'profile',
  'objective',
  'experience',
  'work experience',
  'professional experience',
  'employment history',
  'education',
  'skills',
  'technical skills',
  'projects',
  'key projects',
  'courses',
  'certifications',
  'awards',
  'publications',
  'languages',
  'volunteer experience',
  'references'
])

export const CONTACT_PATTERNS = {
  email: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
  phone: /\+?\d[\d\s().-]{7,}\d/
}
