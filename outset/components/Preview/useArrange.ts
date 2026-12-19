'use client'

import { useCallback, useEffect, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from 'react'
import { reorderSectionIds, stepSectionIds } from '@/lib/arrange'
import { HEADER_ZONES, headerElements, moveHeaderKey, resolveHeader, sidebarContactKeys, type HeaderZone } from '@/lib/header'
import { hasSidebar } from '@/lib/layout'
import type { PageGeometry, SectionSpot } from '@/lib/pdf/geometry'
import { headerTarget, sectionTarget, sidebarTarget, type HeaderTarget, type SectionTarget, type SidebarTarget } from '@/lib/pdf/targets'
import { useStudio } from '@/lib/store'
import type { HeaderKey, ResumeDocument } from '@/types/resume'

export type Drag =
  | { kind: 'section'; id: string; label: string; group: 'main' | 'side' }
  | { kind: 'header'; key: HeaderKey; label: string }

export type Drop =
  | { kind: 'section'; target: SectionTarget }
  | { kind: 'header'; target: HeaderTarget }
  | { kind: 'sidebar'; target: SidebarTarget }
  | null

interface Options {
  doc: ResumeDocument | null
  geometry: PageGeometry[] | null
  zoom: number
  pageRefs: MutableRefObject<(HTMLDivElement | null)[]>
  scroller: MutableRefObject<HTMLDivElement | null>
}

const THRESHOLD = 4
const EDGE = 70

export function useArrange({ doc, geometry, zoom, pageRefs, scroller }: Options) {
  const update = useStudio((state) => state.update)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [drop, setDrop] = useState<Drop>(null)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const scale = (zoom * 96) / 72

  const live = useRef({ doc, geometry, scale })
  live.current = { doc, geometry, scale }
  const active = useRef<Drag | null>(null)
  const pointerAt = useRef({ x: 0, y: 0 })
  const dropRef = useRef<Drop>(null)
  const scrollSpeed = useRef(0)
  const frame = useRef(0)

  const compute = useCallback((x: number, y: number): Drop => {
    const current = active.current
    const { doc: snapshot, geometry: pages, scale: factor } = live.current
    if (!current || !snapshot || !pages) return null
    const rects = pageRefs.current.map((node) => node?.getBoundingClientRect())

    if (current.kind === 'section') {
      const tops = rects.map((rect) => rect?.top ?? 1e9)
      const target = sectionTarget(pages, tops, factor, current.group, current.id, y)
      return target ? { kind: 'section', target } : null
    }

    const first = rects[0]
    if (!first || !pages[0]) return null
    const px = (x - first.left) / factor
    const py = (y - first.top) / factor

    if (hasSidebar(snapshot)) {
      const keys = headerElements(snapshot, sidebarContactKeys(snapshot)).map((element) => element.key)
      const target = sidebarTarget(pages[0], keys, current.key, py)
      return target ? { kind: 'sidebar', target } : null
    }

    const arrangement = resolveHeader(snapshot)
    const visible = {} as Record<HeaderZone, HeaderKey[]>
    for (const zone of HEADER_ZONES) visible[zone] = headerElements(snapshot, arrangement[zone]).map((element) => element.key)
    const target = headerTarget(pages[0], visible, current.key, px, py)
    return target ? { kind: 'header', target } : null
  }, [pageRefs])

  const refresh = useCallback(() => {
    const next = compute(pointerAt.current.x, pointerAt.current.y)
    dropRef.current = next
    setDrop(next)
  }, [compute])

  const finish = useCallback(
    (commit: boolean) => {
      const current = active.current
      const target = dropRef.current
      active.current = null
      dropRef.current = null
      scrollSpeed.current = 0
      cancelAnimationFrame(frame.current)
      document.body.style.userSelect = ''
      setDrag(null)
      setDrop(null)
      if (!commit || !current || !target) return

      if (current.kind === 'section' && target.kind === 'section') {
        update((draft) => {
          const ids = reorderSectionIds(draft.sections, current.id, target.target.beforeId, hasSidebar(draft))
          const lookup = new Map(draft.sections.map((section) => [section.id, section]))
          draft.sections = ids.map((id) => lookup.get(id)!)
        })
      } else if (current.kind === 'header' && target.kind === 'header') {
        update((draft) => {
          draft.header = moveHeaderKey(resolveHeader(draft), current.key, target.target.zone, target.target.before)
        })
      } else if (current.kind === 'header' && target.kind === 'sidebar') {
        update((draft) => {
          const arrangement = resolveHeader(draft)
          const before = target.target.before
          const zone: HeaderZone = before ? (HEADER_ZONES.find((candidate) => arrangement[candidate].includes(before)) ?? 'bottom') : 'bottom'
          draft.header = moveHeaderKey(arrangement, current.key, zone, before)
        })
      }
    },
    [update]
  )

  const begin = useCallback(
    (item: Drag, event: ReactPointerEvent, immediate: boolean) => {
      if (event.button !== 0 || active.current) return
      event.preventDefault()
      event.stopPropagation()
      const start = { x: event.clientX, y: event.clientY }
      let started = false
      pointerAt.current = start
      active.current = item

      const activate = () => {
        started = true
        document.body.style.userSelect = 'none'
        setDrag(item)
        setPointer(pointerAt.current)
        refresh()
        const tick = () => {
          const area = scroller.current
          if (area && scrollSpeed.current) {
            area.scrollTop += scrollSpeed.current
            refresh()
          }
          frame.current = requestAnimationFrame(tick)
        }
        frame.current = requestAnimationFrame(tick)
      }

      if (immediate) activate()

      const move = (moveEvent: PointerEvent) => {
        pointerAt.current = { x: moveEvent.clientX, y: moveEvent.clientY }
        if (!started) {
          if (Math.hypot(moveEvent.clientX - start.x, moveEvent.clientY - start.y) < THRESHOLD) return
          activate()
        }
        setPointer(pointerAt.current)
        const area = scroller.current?.getBoundingClientRect()
        if (area) {
          if (moveEvent.clientY < area.top + EDGE) scrollSpeed.current = -Math.min(18, (area.top + EDGE - moveEvent.clientY) / 4)
          else if (moveEvent.clientY > area.bottom - EDGE) scrollSpeed.current = Math.min(18, (moveEvent.clientY - (area.bottom - EDGE)) / 4)
          else scrollSpeed.current = 0
        }
        refresh()
      }

      const cleanup = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
        window.removeEventListener('keydown', key)
      }
      const up = () => {
        cleanup()
        finish(started)
        active.current = null
      }
      const cancel = () => {
        cleanup()
        finish(false)
      }
      const key = (keyEvent: KeyboardEvent) => {
        if (keyEvent.key === 'Escape') cancel()
      }

      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
      window.addEventListener('keydown', key)
    },
    [finish, refresh, scroller]
  )

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      document.body.style.userSelect = ''
    },
    []
  )

  const beginSection = (spot: SectionSpot, label: string, event: ReactPointerEvent) => begin({ kind: 'section', id: spot.id, label, group: spot.group }, event, true)
  const beginHeader = (key: HeaderKey, label: string, event: ReactPointerEvent) => begin({ kind: 'header', key, label }, event, false)

  const step = (id: string, direction: -1 | 1) =>
    update((draft) => {
      const ids = stepSectionIds(draft.sections, id, direction, hasSidebar(draft))
      const lookup = new Map(draft.sections.map((section) => [section.id, section]))
      draft.sections = ids.map((key) => lookup.get(key)!)
    })

  const canStep = (id: string, direction: -1 | 1) => {
    if (!doc) return false
    const ids = stepSectionIds(doc.sections, id, direction, hasSidebar(doc))
    return ids.some((value, index) => value !== doc.sections[index].id)
  }

  return { drag, drop, pointer, beginSection, beginHeader, step, canStep }
}
