import { placementOf } from './layout'
import type { Section } from '@/types/resume'

const sameGroup = (a: Section, b: Section, grouped: boolean) => !grouped || placementOf(a) === placementOf(b)

export function reorderSectionIds(sections: Section[], id: string, beforeId: string | null, grouped: boolean): string[] {
  const moving = sections.find((section) => section.id === id)
  if (!moving) return sections.map((section) => section.id)
  const rest = sections.filter((section) => section.id !== id)
  let index = rest.length
  if (beforeId) {
    const found = rest.findIndex((section) => section.id === beforeId)
    if (found >= 0) index = found
  } else {
    const peers = rest.filter((section) => sameGroup(section, moving, grouped))
    const last = peers[peers.length - 1]
    index = last ? rest.indexOf(last) + 1 : rest.length
  }
  const ids = rest.map((section) => section.id)
  ids.splice(index, 0, id)
  return ids
}

export function stepSectionIds(sections: Section[], id: string, offset: -1 | 1, grouped: boolean): string[] {
  const index = sections.findIndex((section) => section.id === id)
  if (index < 0) return sections.map((section) => section.id)
  const moving = sections[index]
  let target = index + offset
  while (target >= 0 && target < sections.length && !sameGroup(sections[target], moving, grouped)) target += offset
  if (target < 0 || target >= sections.length) return sections.map((section) => section.id)
  const ids = sections.map((section) => section.id)
  ids.splice(index, 1)
  ids.splice(target, 0, id)
  return ids
}
