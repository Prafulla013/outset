'use client'

import { Icon } from '@/components/ui/Icons'
import { CONTACT_FIELDS } from '@/lib/contact'
import { HEADER_ZONES, headerElements, moveHeaderKey, resolveHeader, type HeaderZone } from '@/lib/header'
import { hasSidebar } from '@/lib/layout'
import { useStudio } from '@/lib/store'
import type { HeaderKey } from '@/types/resume'

const ZONE_NAMES: Record<HeaderZone, string> = { left: 'Left side', right: 'Right side', bottom: 'Below the header' }

const labelOf = (key: HeaderKey) => {
  if (key === 'name') return 'Name'
  if (key === 'label') return 'Title'
  return CONTACT_FIELDS.find((field) => field.key === key)?.label ?? key
}

export function HeaderArranger() {
  const doc = useStudio((state) => state.doc)
  const update = useStudio((state) => state.update)
  const arrangement = resolveHeader(doc)
  const sidebar = hasSidebar(doc)

  const place = (key: HeaderKey, zone: HeaderZone, before: HeaderKey | null) =>
    update((draft) => {
      draft.header = moveHeaderKey(resolveHeader(draft), key, zone, before)
    })

  const shift = (zone: HeaderZone, key: HeaderKey, direction: -1 | 1) => {
    const list = arrangement[zone]
    const visible = new Set(headerElements(doc, list).map((element) => element.key))
    const index = list.indexOf(key)
    let target = index + direction
    while (target >= 0 && target < list.length && !visible.has(list[target])) target += direction
    if (target < 0 || target >= list.length) return
    place(key, zone, direction === -1 ? list[target] : (list[target + 1] ?? null))
  }

  const zones = sidebar ? (['bottom'] as HeaderZone[]) : HEADER_ZONES
  const sidebarKeys = [...arrangement.left, ...arrangement.right, ...arrangement.bottom]

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink/60">Arrange the header</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink/55">
          Move your name, title and contact details up, down or to another side. You can also drag them straight on the page preview.
        </p>
      </div>

      {zones.map((zone) => {
        const elements = sidebar ? headerElements(doc, sidebarKeys).filter((element) => element.kind === 'contact') : headerElements(doc, arrangement[zone])
        const owner = (key: HeaderKey): HeaderZone => HEADER_ZONES.find((candidate) => arrangement[candidate].includes(key)) ?? zone
        return (
          <div key={zone} className="rounded-xl border border-line bg-canvas p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/50">{sidebar ? 'Contact order' : ZONE_NAMES[zone]}</p>
            {elements.length === 0 && <p className="px-1 py-2 text-xs text-ink/40">Nothing here yet</p>}
            <ul className="space-y-1.5">
              {elements.map((element) => {
                const where = owner(element.key)
                return (
                  <li key={element.key} className="flex items-center gap-1.5 rounded-lg border border-line bg-white py-1 pl-3 pr-1">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{labelOf(element.key)}</span>
                    <button type="button" className="btn-icon h-8 w-8" aria-label={`Move ${labelOf(element.key)} up`} onClick={() => shift(where, element.key, -1)}>
                      <Icon name="up" size={15} />
                    </button>
                    <button type="button" className="btn-icon h-8 w-8" aria-label={`Move ${labelOf(element.key)} down`} onClick={() => shift(where, element.key, 1)}>
                      <Icon name="down" size={15} />
                    </button>
                    {!sidebar && (
                      <select
                        aria-label={`Where to show ${labelOf(element.key)}`}
                        className="h-8 rounded-md border border-line bg-white px-1 text-xs font-medium text-ink/70"
                        value={where}
                        onChange={(event) => place(element.key, event.target.value as HeaderZone, null)}
                      >
                        {HEADER_ZONES.map((option) => (
                          <option key={option} value={option}>
                            {ZONE_NAMES[option]}
                          </option>
                        ))}
                      </select>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}

      <button
        type="button"
        className="text-sm font-semibold text-ink/50 transition hover:text-brand"
        onClick={() =>
          update((draft) => {
            draft.header = undefined
          })
        }
      >
        Reset header arrangement
      </button>
    </div>
  )
}
