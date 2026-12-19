import { uid } from './id'
import { contentSignature, sampleContent } from './samples'
import { applyTemplate, DEFAULT_TEMPLATE_ID, TEMPLATES } from './templates'
import type { ResumeDocument, Section, SectionItem, SectionKind, StyleConfig } from '@/types/resume'

export { uid }

export const emptyItem = (): SectionItem => ({
  id: uid(),
  title: '',
  subtitle: '',
  date: '',
  location: '',
  bullets: []
})

const DEFAULT_HEADINGS: Record<SectionKind, string> = {
  summary: 'Profile',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Key Projects',
  courses: 'Courses',
  languages: 'Languages',
  custom: 'Additional'
}

export const DEFAULT_STYLE: StyleConfig = {
  template: 'executive-line',
  headerAlign: 'left',
  headingCase: 'upper',
  headingStyle: 'rule',
  headlineInline: true,
  banner: false,
  bullet: 'disc',
  separator: 'pipe',
  sectionIcons: true,
  contactIcons: true,
  iconTone: 'accent',
  iconWeight: 'regular',
  contactWeight: 'regular',
  headingWeight: 'bold',
  nameStyle: 'normal',
  nameCase: 'normal',
  contactStyle: 'default',
  titleWeight: 'bold',
  bulletColor: 'text',
  structure: 'single',
  sidebarTone: 'tint',
  entryLayout: 'stacked',
  headerLayout: 'stack',
  headingTracking: 'normal',
  pageBackground: 'white'
}

export const createSection = (kind: SectionKind): Section => ({
  id: uid(),
  kind,
  heading: DEFAULT_HEADINGS[kind],
  columns: '1',
  text: '',
  items: kind === 'summary' ? [] : [emptyItem()]
})

export const createDefaultDocument = (): ResumeDocument => {
  const now = Date.now()
  const content = sampleContent('modern')
  const base: ResumeDocument = {
    meta: { id: uid(), title: 'My resume', createdAt: now, updatedAt: now, contentHash: contentSignature(content) },
    basics: content.basics,
    sections: content.sections,
    layout: { pageSize: 'Letter', marginIn: 0.75, sectionGap: 20, bulletGap: 3, lineHeight: 1.4 },
    typography: {
      fontFamily: 'sans',
      bodySize: 10,
      headingSize: 11,
      nameSize: 26,
      textColor: '#1E2229',
      accentColor: '#1E3A5F'
    },
    style: DEFAULT_STYLE
  }
  const preset = TEMPLATES.find((template) => template.id === DEFAULT_TEMPLATE_ID)
  return preset ? applyTemplate(base, preset) : base
}
