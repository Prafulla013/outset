'use client'

import { Icon } from '@/components/ui/Icons'
import { HEADER_ZONES, headerElements, resolveHeader, type HeaderZone } from '@/lib/header'
import { hasSidebar } from '@/lib/layout'
import type { PageGeometry } from '@/lib/pdf/geometry'
import { headerZones } from '@/lib/pdf/targets'
import type { HeaderKey, ResumeDocument } from '@/types/resume'
import type { useArrange } from './useArrange'

const BRAND = '35, 122, 128'
const ZONE_LABELS: Record<HeaderZone, string> = { left: 'Left', right: 'Right', bottom: 'Below header' }

interface ArrangeLayerProps {
  page: PageGeometry
  scale: number
  doc: ResumeDocument
  api: ReturnType<typeof useArrange>
  hover: string | null
  setHover: (value: string | null) => void
  interactive: boolean
}

export function ArrangeLayer({ page, scale, doc, api, hover, setHover, interactive }: ArrangeLayerProps) {
  const px = (value: number) => value * scale
  const sidebar = hasSidebar(doc)
  const draggingSection = api.drag?.kind === 'section' ? api.drag.id : null
  const draggingHeader = api.drag?.kind === 'header' ? api.drag.key : null
  const labelFor = (key: HeaderKey) => headerElements(doc, [key])[0]?.text ?? key

  const visible = {} as Record<HeaderZone, HeaderKey[]>
  const arrangement = resolveHeader(doc)
  for (const zone of HEADER_ZONES) visible[zone] = headerElements(doc, arrangement[zone]).map((element) => element.key)
  const zones = draggingHeader && !sidebar && page.index === 0 ? headerZones(page, visible, draggingHeader) : []
  const activeZone = api.drop?.kind === 'header' ? api.drop.target.zone : null

  return (
    <div className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={{ opacity: interactive ? 1 : 0.25 }}>
      {page.sections.map((spot) => {
        const heading = doc.sections.find((section) => section.id === spot.id)?.heading || 'Section'
        const hot = hover === spot.id || draggingSection === spot.id
        const pill = hot && !api.drag
        const pillWidth = pill ? 92 : 26
        return (
          <div key={spot.id}>
            <div
              className="pointer-events-auto absolute rounded-md transition-colors"
              onPointerEnter={() => setHover(spot.id)}
              onPointerLeave={() => setHover(null)}
              style={{
                left: px(spot.region.x - 6),
                top: px(spot.region.y),
                width: px(spot.region.w + 12),
                height: px(spot.region.h),
                outline: hot ? `1.5px dashed rgba(${BRAND}, 0.65)` : 'none',
                background: draggingSection === spot.id ? 'rgba(23, 38, 63, 0.1)' : hot ? `rgba(${BRAND}, 0.05)` : 'transparent'
              }}
            />
            {!api.drag || draggingSection === spot.id ? (
              <div
                className="pointer-events-auto absolute z-10 flex items-center justify-end gap-0.5 rounded-full border border-line bg-white/95 p-0.5 shadow-card"
                style={{
                  left: px(spot.region.x + spot.region.w) - pillWidth,
                  top: px(spot.heading.y + spot.heading.h / 2) - 14,
                  width: pillWidth,
                  opacity: hot ? 1 : 0.5
                }}
                onPointerEnter={() => setHover(spot.id)}
              >
                {pill && (
                  <button
                    type="button"
                    aria-label={`Move ${heading} up`}
                    disabled={!api.canStep(spot.id, -1)}
                    onClick={() => api.step(spot.id, -1)}
                    className="grid h-6 w-6 place-items-center rounded-full text-ink/70 transition hover:bg-brand-soft hover:text-brand disabled:opacity-30"
                  >
                    <Icon name="up" size={14} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Drag ${heading}`}
                  title="Drag to move this section"
                  onPointerDown={(event) => api.beginSection(spot, heading, event)}
                  className="grid h-6 w-6 cursor-grab touch-none place-items-center rounded-full text-ink/70 transition hover:bg-brand-soft hover:text-brand active:cursor-grabbing"
                >
                  <Icon name="grip" size={14} />
                </button>
                {pill && (
                  <button
                    type="button"
                    aria-label={`Move ${heading} down`}
                    disabled={!api.canStep(spot.id, 1)}
                    onClick={() => api.step(spot.id, 1)}
                    className="grid h-6 w-6 place-items-center rounded-full text-ink/70 transition hover:bg-brand-soft hover:text-brand disabled:opacity-30"
                  >
                    <Icon name="down" size={14} />
                  </button>
                )}
              </div>
            ) : null}
          </div>
        )
      })}

      {page.index === 0 &&
        page.header.map((spot) => {
          const hot = hover === `h:${spot.key}` || draggingHeader === spot.key
          return (
            <div
              key={spot.key}
              title="Drag to move"
              className="pointer-events-auto absolute cursor-grab touch-none rounded transition-colors active:cursor-grabbing"
              onPointerEnter={() => setHover(`h:${spot.key}`)}
              onPointerLeave={() => setHover(null)}
              onPointerDown={(event) => api.beginHeader(spot.key, labelFor(spot.key), event)}
              style={{
                left: px(spot.rect.x),
                top: px(spot.rect.y),
                width: px(spot.rect.w),
                height: px(spot.rect.h),
                outline: hot ? `1.5px dashed rgba(${BRAND}, 0.75)` : 'none',
                background: draggingHeader === spot.key ? 'rgba(23, 38, 63, 0.12)' : hot ? `rgba(${BRAND}, 0.08)` : 'transparent'
              }}
            />
          )
        })}

      {zones.map(({ zone, rect }) => {
        const active = activeZone === zone
        const members = visible[zone].filter((key) => key !== draggingHeader)
        return (
          <div
            key={zone}
            className="absolute rounded-lg transition-colors"
            style={{
              left: px(rect.x),
              top: px(rect.y),
              width: px(rect.w),
              height: px(rect.h),
              border: `1.5px dashed rgba(${BRAND}, ${active ? 0.9 : 0.45})`,
              background: active ? `rgba(${BRAND}, 0.13)` : `rgba(${BRAND}, 0.04)`
            }}
          >
            <span className="absolute left-2 top-1 rounded bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">{ZONE_LABELS[zone]}</span>
            {active && members.length === 0 && <span className="absolute inset-0 grid place-items-center text-xs font-semibold text-brand">Drop here</span>}
          </div>
        )
      })}

      {api.drop?.kind === 'header' && page.index === 0 && api.drop.target.mark && (
        <div
          className="absolute rounded-full"
          style={{
            left: px(api.drop.target.mark.rect.x),
            top: px(api.drop.target.mark.rect.y),
            width: api.drop.target.mark.vertical ? 3 : px(api.drop.target.mark.rect.w),
            height: api.drop.target.mark.vertical ? px(api.drop.target.mark.rect.h) : 3,
            background: `rgb(${BRAND})`
          }}
        />
      )}

      {api.drop?.kind === 'sidebar' && page.index === 0 && api.drop.target.mark && (
        <div
          className="absolute rounded-full"
          style={{ left: px(api.drop.target.mark.x), top: px(api.drop.target.mark.y), width: px(api.drop.target.mark.w), height: 3, background: `rgb(${BRAND})` }}
        />
      )}

      {api.drop?.kind === 'section' && api.drop.target.page === page.index && (
        <div
          className="absolute"
          style={{ left: px(api.drop.target.left - 6), top: px(api.drop.target.y) - 2, width: px(api.drop.target.right - api.drop.target.left + 12), height: 4 }}
        >
          <div className="h-full w-full rounded-full" style={{ background: `rgb(${BRAND})`, boxShadow: `0 0 0 3px rgba(${BRAND}, 0.2)` }} />
          <span className="absolute -top-6 left-0 rounded bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">Move here</span>
        </div>
      )}
    </div>
  )
}
