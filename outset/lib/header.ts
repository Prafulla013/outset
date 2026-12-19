import { CONTACT_FIELDS } from './contact'
import type { IconName } from './icon-data'
import type { HeaderArrangement, HeaderKey, ResumeDocument } from '@/types/resume'

export type HeaderZone = 'left' | 'right' | 'bottom'

export const HEADER_ZONES: HeaderZone[] = ['left', 'right', 'bottom']

const CONTACT_KEYS = CONTACT_FIELDS.map((field) => field.key) as HeaderKey[]

export const HEADER_KEYS: HeaderKey[] = ['name', 'label', ...CONTACT_KEYS]

export const isContactKey = (key: HeaderKey) => key !== 'name' && key !== 'label'

export const defaultArrangement = (split: boolean): HeaderArrangement =>
  split
    ? { left: ['name', 'label'], right: [...CONTACT_KEYS], bottom: [] }
    : { left: ['name', 'label'], right: [], bottom: [...CONTACT_KEYS] }

export function resolveHeader(doc: ResumeDocument): HeaderArrangement {
  const source = doc.header ?? defaultArrangement(doc.style.headerLayout === 'split')
  const seen = new Set<HeaderKey>()
  const clean = (list: HeaderKey[]) =>
    list.filter((key) => {
      if (!HEADER_KEYS.includes(key) || seen.has(key)) return false
      seen.add(key)
      return true
    })
  const left = clean(source.left)
  const right = clean(source.right)
  const bottom = clean(source.bottom)
  for (const key of HEADER_KEYS) {
    if (seen.has(key)) continue
    if (isContactKey(key)) bottom.push(key)
    else left.push(key)
  }
  return { left, right, bottom }
}

export interface HeaderElement {
  key: HeaderKey
  kind: 'name' | 'label' | 'contact'
  icon?: IconName
  text: string
  plain: string
}

export function headerElements(doc: ResumeDocument, keys: HeaderKey[]): HeaderElement[] {
  const { basics, style } = doc
  const elements: HeaderElement[] = []
  for (const key of keys) {
    if (key === 'name') {
      if (basics.name.trim()) elements.push({ key, kind: 'name', text: basics.name.trim(), plain: basics.name.trim() })
    } else if (key === 'label') {
      if (basics.label.trim() && !style.headlineInline) elements.push({ key, kind: 'label', text: basics.label.trim(), plain: basics.label.trim() })
    } else {
      const field = CONTACT_FIELDS.find((candidate) => candidate.key === key)
      const value = (basics[key] ?? '').trim()
      if (field && value) elements.push({ key, kind: 'contact', icon: field.icon, text: value, plain: `${field.prefix ?? ''}${value}` })
    }
  }
  return elements
}

export const zoneElements = (doc: ResumeDocument, zone: HeaderZone) => headerElements(doc, resolveHeader(doc)[zone])

export function sidebarContactKeys(doc: ResumeDocument): HeaderKey[] {
  const arrangement = resolveHeader(doc)
  return [...arrangement.left, ...arrangement.right, ...arrangement.bottom].filter(isContactKey)
}

export function moveHeaderKey(arrangement: HeaderArrangement, key: HeaderKey, zone: HeaderZone, before: HeaderKey | null): HeaderArrangement {
  const next: HeaderArrangement = {
    left: arrangement.left.filter((item) => item !== key),
    right: arrangement.right.filter((item) => item !== key),
    bottom: arrangement.bottom.filter((item) => item !== key)
  }
  const target = next[zone]
  const index = before ? target.indexOf(before) : -1
  if (index >= 0) target.splice(index, 0, key)
  else target.push(key)
  return next
}
