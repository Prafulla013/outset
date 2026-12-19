'use client'

import { TextAreaField, TextField } from '@/components/ui/Controls'
import { Icon } from '@/components/ui/Icons'
import { SaveButton } from '@/components/ui/SaveButton'
import { SectionFormatControls } from '@/components/Style/SectionFormatControls'
import { COMPACT_KINDS, ITEM_LABELS } from '@/lib/constants'
import { PICKABLE_ICONS, sectionIconFor } from '@/lib/section-icons'
import { emptyItem } from '@/lib/defaults'
import { useStudio } from '@/lib/store'
import type { Section, SectionItem } from '@/types/resume'

export function SectionEditor({ section, onBack }: { section: Section; onBack: () => void }) {
  const update = useStudio((state) => state.update)
  const labels = ITEM_LABELS[section.kind]
  const compact = COMPACT_KINDS.includes(section.kind)

  const mutate = (recipe: (target: Section) => void, key?: string) =>
    update((draft) => {
      const target = draft.sections.find((candidate) => candidate.id === section.id)
      if (target) recipe(target)
    }, key)

  const patchItem = (item: SectionItem, patch: Partial<SectionItem>) =>
    mutate((target) => {
      const entry = target.items.find((candidate) => candidate.id === item.id)
      if (entry) Object.assign(entry, patch)
    }, `${item.id}.${Object.keys(patch)[0]}`)

  const moveItem = (index: number, offset: number) =>
    mutate((target) => {
      const next = index + offset
      if (next < 0 || next >= target.items.length) return
      const [moved] = target.items.splice(index, 1)
      target.items.splice(next, 0, moved)
    })

  const removeSection = () => {
    update((draft) => {
      draft.sections = draft.sections.filter((candidate) => candidate.id !== section.id)
    })
    onBack()
  }

  return (
    <div className="space-y-5">
      <TextField label="Section title" value={section.heading} onChange={(value) => mutate((target) => { target.heading = value }, 'heading')} />

      <div>
        <span className="field-label">
          <span>Sidebar designs</span>
        </span>
        <div className="flex gap-1 rounded-lg bg-linen p-1">
          {(['main', 'side'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={(section.placement ?? 'auto') === value}
              onClick={() => mutate((target) => { target.placement = value })}
              className={`h-9 flex-1 rounded-md px-2 text-sm font-semibold transition ${(section.placement ?? 'auto') === value ? 'bg-white text-brand shadow-card' : 'text-ink/55 hover:text-ink'}`}
            >
              {value === 'main' ? 'Main column' : 'Sidebar'}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={!section.placement}
            onClick={() => mutate((target) => { target.placement = undefined })}
            className={`h-9 flex-1 rounded-md px-2 text-sm font-semibold transition ${!section.placement ? 'bg-white text-brand shadow-card' : 'text-ink/55 hover:text-ink'}`}
          >
            Auto
          </button>
        </div>
        <p className="mt-2 text-xs text-ink/50">Only applies to designs with a sidebar.</p>
      </div>

      <div>
        <span className="field-label">
          <span>Section icon</span>
          <span className="font-normal text-ink/45">{section.icon ? 'Custom' : 'Automatic'}</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={!section.icon}
            onClick={() => mutate((target) => { target.icon = undefined })}
            className={`h-10 rounded-lg border px-3 text-xs font-semibold transition ${!section.icon ? 'border-brand bg-brand-soft text-brand' : 'border-line text-ink/60 hover:bg-linen'}`}
          >
            Auto
          </button>
          {PICKABLE_ICONS.map((name) => (
            <button
              key={name}
              type="button"
              aria-label={`Use ${name} icon`}
              aria-pressed={section.icon === name}
              onClick={() => mutate((target) => { target.icon = name })}
              className={`grid h-10 w-10 place-items-center rounded-lg border transition ${
                section.icon === name ? 'border-brand bg-brand-soft text-brand' : 'border-line text-ink/55 hover:bg-linen'
              }`}
            >
              <Icon name={name} size={18} />
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink/50">Showing the {sectionIconFor(section)} icon. Turn icons on or off in Style.</p>
      </div>

      <details className="group rounded-xl border border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">
          Section style
          <span className="text-xs font-normal text-ink/45 group-open:hidden">Layout, alignment, spacing</span>
        </summary>
        <div className="border-t border-line p-4">
          <SectionFormatControls section={section} />
        </div>
      </details>

      {section.kind === 'summary' ? (
        <TextAreaField label="Text" rows={8} value={section.text} onChange={(value) => mutate((target) => { target.text = value }, 'text')} />
      ) : (
        <>
          {section.items.map((item, index) => (
            <div key={item.id} className="space-y-4 rounded-xl border border-line bg-canvas p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-ink/50">Entry {index + 1}</span>
                <div className="flex items-center gap-1">
                  <SaveButton label="Save entry" size="sm" />
                  <button type="button" className="btn-icon h-8 w-8" aria-label="Move entry up" disabled={index === 0} onClick={() => moveItem(index, -1)}>
                    <Icon name="up" size={16} />
                  </button>
                  <button type="button" className="btn-icon h-8 w-8" aria-label="Move entry down" disabled={index === section.items.length - 1} onClick={() => moveItem(index, 1)}>
                    <Icon name="down" size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon h-8 w-8 hover:text-red-600"
                    aria-label="Remove entry"
                    onClick={() => mutate((target) => { target.items = target.items.filter((candidate) => candidate.id !== item.id) })}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
              <TextField label={labels.title} value={item.title} onChange={(value) => patchItem(item, { title: value })} />
              <TextField label={labels.subtitle} value={item.subtitle} onChange={(value) => patchItem(item, { subtitle: value })} />
              {!compact && (
                <div className="grid grid-cols-2 gap-3">
                  <TextField label="Dates" placeholder="06/2022 – Present" value={item.date} onChange={(value) => patchItem(item, { date: value })} />
                  <TextField label="Location" value={item.location} onChange={(value) => patchItem(item, { location: value })} />
                </div>
              )}
              {!compact && (
                <TextAreaField
                  label="Bullet points, one per line"
                  rows={5}
                  value={item.bullets.join('\n')}
                  onChange={(value) => patchItem(item, { bullets: value.split('\n') })}
                />
              )}
            </div>
          ))}
          <button type="button" className="btn w-full border-dashed" onClick={() => mutate((target) => { target.items.push(emptyItem()) })}>
            <Icon name="plus" size={16} />
            Add entry
          </button>
        </>
      )}

      <div className="rounded-xl border border-brand/25 bg-brand-soft p-4">
        <p className="mb-3 text-sm text-ink/70">Finished with this section? Save it to keep your place.</p>
        <SaveButton label="Save section" primary />
      </div>

      <button type="button" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/45 transition hover:text-red-600" onClick={removeSection}>
        <Icon name="trash" size={16} />
        Delete this section
      </button>
    </div>
  )
}
