import type { HeaderZone } from '@/lib/header'
import type { HeaderKey } from '@/types/resume'
import type { PageGeometry, Rect } from './geometry'

export interface SectionTarget {
  page: number
  y: number
  beforeId: string | null
  left: number
  right: number
}

export function sectionTarget(
  pages: PageGeometry[],
  tops: number[],
  scale: number,
  group: 'main' | 'side',
  draggedId: string,
  pointerY: number
): SectionTarget | null {
  const slots: (SectionTarget & { client: number })[] = []
  let last: { page: number; bottom: number; left: number; right: number } | null = null

  pages.forEach((page) => {
    const bounds = group === 'side' ? page.sideBounds : page.mainBounds
    const spots = page.sections.filter((spot) => spot.group === group).sort((a, b) => a.heading.y - b.heading.y)
    for (const spot of spots) {
      if (spot.id !== draggedId) {
        const y = spot.heading.y - 6
        slots.push({ page: page.index, y, beforeId: spot.id, left: bounds.left, right: bounds.right, client: tops[page.index] + y * scale })
        last = { page: page.index, bottom: spot.region.y + spot.region.h, left: bounds.left, right: bounds.right }
      }
    }
  })

  if (last) {
    const end = last as { page: number; bottom: number; left: number; right: number }
    slots.push({ page: end.page, y: end.bottom, beforeId: null, left: end.left, right: end.right, client: tops[end.page] + end.bottom * scale })
  }
  if (!slots.length) return null

  let best = slots[0]
  for (const slot of slots) {
    if (Math.abs(slot.client - pointerY) < Math.abs(best.client - pointerY)) best = slot
  }
  return { page: best.page, y: best.y, beforeId: best.beforeId, left: best.left, right: best.right }
}

export interface ZoneRect {
  zone: HeaderZone
  rect: Rect
}

const union = (rects: Rect[]): Rect => {
  const x = Math.min(...rects.map((rect) => rect.x))
  const y = Math.min(...rects.map((rect) => rect.y))
  const right = Math.max(...rects.map((rect) => rect.x + rect.w))
  const bottom = Math.max(...rects.map((rect) => rect.y + rect.h))
  return { x, y, w: right - x, h: bottom - y }
}

export function headerZones(page: PageGeometry, visible: Record<HeaderZone, HeaderKey[]>, draggedKey: HeaderKey): ZoneRect[] {
  const margin = page.mainBounds.left
  const spots = new Map(page.header.map((spot) => [spot.key, spot.rect]))
  const bottomRects = visible.bottom.filter((key) => key !== draggedKey && spots.has(key)).map((key) => spots.get(key)!)
  const bottom: Rect = bottomRects.length
    ? { x: margin, y: union(bottomRects).y - 6, w: page.width - margin * 2, h: union(bottomRects).h + 12 }
    : { x: margin, y: Math.max(20, page.headerBottom - 30), w: page.width - margin * 2, h: 30 }
  const mid = page.width / 2
  const height = Math.max(20, bottom.y - 2)
  return [
    { zone: 'left', rect: { x: margin, y: 0, w: mid - margin - 4, h: height } },
    { zone: 'right', rect: { x: mid + 4, y: 0, w: page.width - margin - mid - 4, h: height } },
    { zone: 'bottom', rect: bottom }
  ]
}

export interface HeaderTarget {
  zone: HeaderZone
  before: HeaderKey | null
  mark: { rect: Rect; vertical: boolean } | null
  zones: ZoneRect[]
}

export function headerTarget(page: PageGeometry, visible: Record<HeaderZone, HeaderKey[]>, draggedKey: HeaderKey, px: number, py: number): HeaderTarget | null {
  const zones = headerZones(page, visible, draggedKey)
  if (py < -30 || py > page.headerBottom + 40) return null

  const bottom = zones[2].rect
  const mid = page.width / 2
  const zone: HeaderZone = py >= bottom.y - 2 ? 'bottom' : px < mid ? 'left' : 'right'
  const zoneRect = zones.find((entry) => entry.zone === zone)!.rect
  const spots = new Map(page.header.map((spot) => [spot.key, spot.rect]))
  const members = visible[zone].filter((key) => key !== draggedKey && spots.has(key))

  let before: HeaderKey | null = null
  for (const key of members) {
    const rect = spots.get(key)!
    const centerX = rect.x + rect.w / 2
    if (zone === 'bottom') {
      if (py < rect.y - 2 || (py <= rect.y + rect.h + 2 && px < centerX)) {
        before = key
        break
      }
    } else if (py < rect.y + rect.h / 2) {
      before = key
      break
    }
  }

  let mark: HeaderTarget['mark'] = null
  if (members.length) {
    const anchor = spots.get(before ?? members[members.length - 1])!
    if (zone === 'bottom') {
      const x = before ? anchor.x - 4 : anchor.x + anchor.w + 4
      mark = { rect: { x, y: anchor.y, w: 3, h: anchor.h }, vertical: true }
    } else {
      const y = before ? anchor.y - 3 : anchor.y + anchor.h + 3
      mark = { rect: { x: zoneRect.x, y, w: zoneRect.w, h: 3 }, vertical: false }
    }
  }
  return { zone, before, mark, zones }
}

export interface SidebarTarget {
  before: HeaderKey | null
  mark: Rect | null
}

export function sidebarTarget(page: PageGeometry, ordered: HeaderKey[], draggedKey: HeaderKey, py: number): SidebarTarget | null {
  const spots = new Map(page.header.map((spot) => [spot.key, spot.rect]))
  const members = ordered.filter((key) => key !== draggedKey && spots.has(key))
  if (!members.length) return null
  const top = spots.get(members[0])!.y
  const bottom = spots.get(members[members.length - 1])!
  if (py < top - 40 || py > bottom.y + bottom.h + 40) return null
  const side = page.sideBounds

  let before: HeaderKey | null = null
  for (const key of members) {
    const rect = spots.get(key)!
    if (py < rect.y + rect.h / 2) {
      before = key
      break
    }
  }
  const anchor = spots.get(before ?? members[members.length - 1])!
  const y = before ? anchor.y - 3 : anchor.y + anchor.h + 3
  return { before, mark: { x: side.left, y, w: side.right - side.left, h: 3 } }
}
