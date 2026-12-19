'use client'

import { useState } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Inspector } from '@/components/Inspector'
import { Icon, kindIcon } from '@/components/ui/Icons'
import { SaveButton } from '@/components/ui/SaveButton'
import { SECTION_KINDS } from '@/lib/constants'
import { stepSectionIds } from '@/lib/arrange'
import { createSection } from '@/lib/defaults'
import { useStudio } from '@/lib/store'
import type { SectionKind } from '@/types/resume'
import { ProfileEditor } from './ProfileEditor'
import { Row, SectionRow } from './SectionRow'
import { SectionEditor } from './SectionEditor'

export function ContentView() {
  const basics = useStudio((state) => state.doc.basics)
  const sections = useStudio((state) => state.doc.sections)
  const update = useStudio((state) => state.update)
  const [route, setRoute] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    update((draft) => {
      const from = draft.sections.findIndex((section) => section.id === active.id)
      const to = draft.sections.findIndex((section) => section.id === over.id)
      if (from < 0 || to < 0) return
      const [moved] = draft.sections.splice(from, 1)
      draft.sections.splice(to, 0, moved)
    })
  }

  const step = (id: string, offset: -1 | 1) =>
    update((draft) => {
      const ids = stepSectionIds(draft.sections, id, offset, false)
      const lookup = new Map(draft.sections.map((section) => [section.id, section]))
      draft.sections = ids.map((key) => lookup.get(key)!)
    })

  const add = (kind: SectionKind) => {
    const section = createSection(kind)
    update((draft) => {
      draft.sections.push(section)
    })
    setRoute(section.id)
  }

  const back = (
    <div className="mb-5 flex items-center justify-between">
      <button type="button" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline" onClick={() => setRoute(null)}>
        <Icon name="arrowLeft" size={16} />
        All sections
      </button>
      <SaveButton label={route === 'profile' ? 'Save details' : 'Save section'} size="sm" primary />
    </div>
  )

  if (route === 'profile') {
    return (
      <Inspector title="Personal details" subtitle="How recruiters reach you">
        {back}
        <ProfileEditor />
      </Inspector>
    )
  }

  const active = sections.find((section) => section.id === route)
  if (active) {
    return (
      <Inspector title={active.heading || 'Untitled section'} subtitle="Edits appear in the preview as you type">
        {back}
        <SectionEditor key={active.id} section={active} onBack={() => setRoute(null)} />
      </Inspector>
    )
  }

  return (
    <Inspector title="Write" subtitle="Reorder with the arrows or drag the handle. You can also move sections and header items right on the page.">
      <div className="space-y-2.5">
        <Row icon="user" title="Personal details" subtitle={basics.name || 'Add your name'} onOpen={() => setRoute('profile')} />
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={sections.map((section) => section.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2.5">
              {sections.map((section, index) => (
                <SectionRow
                  key={section.id}
                  section={section}
                  onOpen={() => setRoute(section.id)}
                  onUp={index > 0 ? () => step(section.id, -1) : undefined}
                  onDown={index < sections.length - 1 ? () => step(section.id, 1) : undefined}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <h2 className="mb-3 mt-8 text-xs font-semibold uppercase tracking-[0.1em] text-ink/60">Add a section</h2>
      <div className="grid grid-cols-2 gap-2">
        {SECTION_KINDS.map((kind) => (
          <button key={kind.value} type="button" onClick={() => add(kind.value)} className="flex items-center gap-2.5 rounded-lg border border-dashed border-line px-3 py-2.5 text-left text-sm font-semibold text-ink/75 transition hover:border-brand hover:bg-brand-soft hover:text-brand">
            <Icon name={kindIcon(kind.value)} size={16} />
            {kind.label}
          </button>
        ))}
      </div>
    </Inspector>
  )
}
