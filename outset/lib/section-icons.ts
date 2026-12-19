import { isIconName, type IconName } from './icon-data'
import type { Section, SectionKind } from '@/types/resume'

export const PICKABLE_ICONS: IconName[] = ['user', 'briefcase', 'cap', 'spark', 'folder', 'book', 'globe', 'star', 'badge', 'trophy', 'heart', 'shield', 'pen', 'layout', 'link', 'flag']

const BY_KIND: Record<Exclude<SectionKind, 'custom'>, IconName> = {
  summary: 'user',
  experience: 'briefcase',
  education: 'cap',
  skills: 'spark',
  projects: 'folder',
  courses: 'book',
  languages: 'globe'
}

const BY_NAME: [RegExp, IconName][] = [
  [/certif|licen|accredit/i, 'badge'],
  [/award|honou?r|achiev|recogni/i, 'trophy'],
  [/volunt|communit|charit/i, 'heart'],
  [/publi|research|paper|writing/i, 'book'],
  [/refer/i, 'user'],
  [/interest|hobb/i, 'star'],
  [/project|portfolio/i, 'folder'],
  [/skill|tool|tech|stack/i, 'spark'],
  [/educat|school|academ/i, 'cap'],
  [/experien|employ|work|career/i, 'briefcase'],
  [/course|train|learn/i, 'book'],
  [/language/i, 'globe']
]

export function sectionIconFor(section: Section): IconName {
  if (section.icon && isIconName(section.icon)) return section.icon
  if (section.kind !== 'custom') return BY_KIND[section.kind]
  return BY_NAME.find(([pattern]) => pattern.test(section.heading))?.[1] ?? 'star'
}
