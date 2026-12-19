'use client'

import { ChoiceGrid, SegmentedField, SelectField } from '@/components/ui/Controls'
import { COLUMN_PRESETS } from '@/lib/constants'
import { useStudio } from '@/lib/store'
import type { BulletStyle, ColumnPreset, EntryLayout, EntrySpacing, Section, SectionAlign, SectionFormat, SectionLayout } from '@/types/resume'

const inherit = { value: 'inherit', label: 'Default' }

export function SectionFormatControls({ section }: { section: Section }) {
  const update = useStudio((state) => state.update)
  const format = section.format ?? {}

  const mutate = (recipe: (target: Section) => void, key: string) =>
    update((draft) => {
      const target = draft.sections.find((candidate) => candidate.id === section.id)
      if (target) recipe(target)
    }, `${section.id}.${key}`)

  const setFormat = <K extends keyof SectionFormat>(key: K, value: SectionFormat[K]) =>
    mutate((target) => {
      target.format = { ...(target.format ?? {}), [key]: value }
    }, key)

  const fromChoice = <T extends string>(value: string): T | undefined => (value === 'inherit' ? undefined : (value as T))

  const textual = section.kind === 'summary'

  return (
    <div className="space-y-5">
      {!textual && (
        <ChoiceGrid
          label="How items are shown"
          value={format.layout ?? 'auto'}
          columns={3}
          options={[
            { value: 'auto', label: 'Auto' },
            { value: 'entries', label: 'Entries' },
            { value: 'list', label: 'List' },
            { value: 'grid', label: 'Grid' },
            { value: 'inline', label: 'Inline' },
            { value: 'chips', label: 'Chips' }
          ]}
          onChange={(value) => setFormat('layout', value as SectionLayout)}
        />
      )}

      {!textual && (
        <SelectField
          label="Columns"
          value={section.columns}
          options={Object.entries(COLUMN_PRESETS).map(([value, preset]) => ({ value, label: preset.label }))}
          onChange={(value) => mutate((target) => { target.columns = value as ColumnPreset }, 'columns')}
        />
      )}

      <SegmentedField
        label="Text alignment"
        value={format.align ?? 'left'}
        options={[
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
          { value: 'justify', label: 'Justify' }
        ]}
        onChange={(value) => setFormat('align', value as SectionAlign)}
      />

      <SegmentedField
        label="Heading alignment"
        value={format.headingAlign ?? 'left'}
        options={[
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' }
        ]}
        onChange={(value) => setFormat('headingAlign', value as 'left' | 'center' | 'right')}
      />

      {!textual && (
        <>
          <ChoiceGrid
            label="Entry layout"
            columns={3}
            value={format.entryLayout ?? 'inherit'}
            options={[inherit, { value: 'stacked', label: 'Stacked' }, { value: 'dateLeft', label: 'Dates left' }, { value: 'metaRight', label: 'Meta right' }, { value: 'lines', label: 'Lines' }]}
            onChange={(value) => setFormat('entryLayout', fromChoice<EntryLayout>(value))}
          />
          <SegmentedField
            label="Spacing between entries"
            value={format.spacing ?? 'normal'}
            options={[
              { value: 'compact', label: 'Compact' },
              { value: 'normal', label: 'Normal' },
              { value: 'relaxed', label: 'Relaxed' }
            ]}
            onChange={(value) => setFormat('spacing', value as EntrySpacing)}
          />
          <SegmentedField
            label="Bullet marker"
            value={format.bullet ?? 'inherit'}
            options={[inherit, { value: 'disc', label: '•' }, { value: 'dash', label: '–' }, { value: 'arrow', label: '›' }, { value: 'none', label: 'None' }]}
            onChange={(value) => setFormat('bullet', fromChoice<BulletStyle>(value))}
          />
          <SegmentedField
            label="Dates"
            value={format.hideDates ? 'hide' : 'show'}
            options={[
              { value: 'show', label: 'Show' },
              { value: 'hide', label: 'Hide' }
            ]}
            onChange={(value) => setFormat('hideDates', value === 'hide')}
          />
          <SegmentedField
            label="Locations"
            value={format.hideLocation ? 'hide' : 'show'}
            options={[
              { value: 'show', label: 'Show' },
              { value: 'hide', label: 'Hide' }
            ]}
            onChange={(value) => setFormat('hideLocation', value === 'hide')}
          />
        </>
      )}

      <button
        type="button"
        className="text-sm font-semibold text-ink/50 transition hover:text-brand"
        onClick={() => mutate((target) => { target.format = undefined }, 'reset')}
      >
        Reset this section's style
      </button>
    </div>
  )
}
