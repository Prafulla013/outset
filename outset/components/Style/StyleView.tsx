'use client'

import { useState } from 'react'
import { Inspector } from '@/components/Inspector'
import { TemplateThumb } from '@/components/Gallery/TemplateThumb'
import { ChoiceGrid, ColorField, Group, RangeField, SegmentedField, SelectField } from '@/components/ui/Controls'
import { SectionFormatControls } from './SectionFormatControls'
import { Icon } from '@/components/ui/Icons'
import type { View } from '@/components/Rail'
import { COLUMN_PRESETS, FONT_STACKS } from '@/lib/constants'
import { tint } from '@/lib/color'
import { useStudio } from '@/lib/store'
import { TEMPLATES } from '@/lib/templates'
import type { BulletColor, ContactStyle, HeadingWeight, NameCase, NameStyle, TitleWeight, PageBackground, BulletStyle, ColumnPreset, EntryLayout, FontFamilyKey, HeaderLayout, HeadingStyle, HeadingTracking, IconTone, IconWeight, LayoutConfig, PageSize, SeparatorStyle, SidebarTone, Structure, StyleConfig, TextWeight, TypographyConfig } from '@/types/resume'

const TABS = [
  { id: 'design', label: 'Design' },
  { id: 'layout', label: 'Layout' },
  { id: 'type', label: 'Type' },
  { id: 'spacing', label: 'Spacing' },
  { id: 'color', label: 'Color' },
  { id: 'background', label: 'Background' },
  { id: 'sections', label: 'Sections' },
  { id: 'header', label: 'Header' },
  { id: 'icons', label: 'Icons' },
  { id: 'headings', label: 'Headings' }
] as const

type TabId = (typeof TABS)[number]['id']

const SWATCHES = ['#237A80', '#1E3A5F', '#1D4ED8', '#0F766E', '#4338CA', '#6B2D5C', '#7F1D1D', '#B4532F', '#B45309', '#14532D', '#334155', '#1E2229']

const BACKGROUNDS: { value: PageBackground; label: string; swatch: (accent: string) => string }[] = [
  { value: 'white', label: 'White', swatch: () => '#FFFFFF' },
  { value: 'paper', label: 'Warm paper', swatch: () => '#FBF8F2' },
  { value: 'cool', label: 'Cool grey', swatch: () => '#F5F8FC' },
  { value: 'tint', label: 'Accent tint', swatch: (accent) => tint(accent, 0.95) },
  { value: 'band', label: 'Top band', swatch: () => '#FFFFFF' },
  { value: 'edge', label: 'Side edge', swatch: () => '#FFFFFF' }
]

function ColumnPreview({ weights }: { weights: number[] }) {
  return (
    <span className="flex h-4 w-14 gap-0.5" aria-hidden>
      {weights.map((weight, index) => (
        <span key={index} className="rounded-sm bg-brand/60" style={{ flexGrow: weight, flexBasis: 0 }} />
      ))}
    </span>
  )
}

export function StyleView({ onView }: { onView: (view: View) => void }) {
  const doc = useStudio((state) => state.doc)
  const update = useStudio((state) => state.update)
  const [tab, setTab] = useState<TabId>('design')
  const [sectionId, setSectionId] = useState('')
  const { layout, typography, style, sections } = doc
  const current = TEMPLATES.find((preset) => preset.id === style.template)

  const setLayout = <K extends keyof LayoutConfig>(key: K, value: LayoutConfig[K]) =>
    update((draft) => {
      draft.layout[key] = value
    }, `layout.${key}`)

  const setTypography = <K extends keyof TypographyConfig>(key: K, value: TypographyConfig[K]) =>
    update((draft) => {
      draft.typography[key] = value
    }, `typography.${key}`)

  const setStyle = <K extends keyof StyleConfig>(key: K, value: StyleConfig[K]) =>
    update((draft) => {
      draft.style[key] = value
    }, `style.${key}`)

  const setColumns = (id: string, columns: ColumnPreset) =>
    update((draft) => {
      const target = draft.sections.find((section) => section.id === id)
      if (target) target.columns = columns
    })

  return (
    <Inspector title="Style" subtitle="Fine-tune every detail of the design">
      <div role="tablist" aria-label="Style options" className="-mx-1 mb-6 flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`h-9 rounded-full px-4 text-sm font-semibold transition ${
              tab === item.id ? 'bg-ink text-white' : 'bg-linen text-ink/65 hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'design' && (
        <Group title="Current design" hint="Pick from the full library, then adjust anything here.">
          <div className="flex gap-4 rounded-xl border border-line bg-canvas p-4">
            {current && (
              <span className="shrink-0 overflow-hidden rounded-md shadow-card ring-1 ring-line">
                <TemplateThumb doc={doc} preset={current} width={110} />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-lg font-semibold">{current?.name ?? 'Custom design'}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/55">{current?.summary ?? 'Your own combination of settings.'}</p>
              <button type="button" className="btn btn-dark mt-4 h-9" onClick={() => onView('templates')}>
                <Icon name="gallery" size={16} />
                Browse {TEMPLATES.length} designs
              </button>
            </div>
          </div>
        </Group>
      )}

      {tab === 'layout' && (
        <>
          <Group title="Page">
            <SelectField
              label="Paper size"
              value={layout.pageSize}
              options={[
                { value: 'Letter', label: 'Letter (US and Canada)' },
                { value: 'A4', label: 'A4 (International)' }
              ]}
              onChange={(value) => setLayout('pageSize', value as PageSize)}
            />
            <RangeField label="Page margins" value={layout.marginIn} min={0.1} max={1.2} step={0.05} unit=" in" onChange={(value) => setLayout('marginIn', value)} />
          </Group>
          <Group title="Structure" hint="Single column is the safest choice for ATS parsers. Sidebar designs hold contact details, skills and languages.">
            <SegmentedField
              label="Page structure"
              value={style.structure}
              options={[
                { value: 'single', label: 'Single' },
                { value: 'sidebar-left', label: 'Sidebar left' },
                { value: 'sidebar-right', label: 'Sidebar right' }
              ]}
              onChange={(value) => setStyle('structure', value as Structure)}
            />
            {style.structure !== 'single' && (
              <SegmentedField
                label="Sidebar style"
                value={style.sidebarTone}
                options={[
                  { value: 'tint', label: 'Tinted' },
                  { value: 'dark', label: 'Dark' },
                  { value: 'none', label: 'Plain' }
                ]}
                onChange={(value) => setStyle('sidebarTone', value as SidebarTone)}
              />
            )}
            <ChoiceGrid
              label="Entries"
              columns={2}
              value={style.entryLayout}
              options={[
                { value: 'stacked', label: 'Stacked' },
                { value: 'dateLeft', label: 'Dates left' },
                { value: 'metaRight', label: 'Meta right' },
                { value: 'lines', label: 'Lines' }
              ]}
              onChange={(value) => setStyle('entryLayout', value as EntryLayout)}
            />
          </Group>
          <Group title="Column grid" hint="Applies to stacked entries in the main column.">
            {sections.map((section) => (
              <div key={section.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{section.heading || 'Untitled section'}</span>
                <ColumnPreview weights={COLUMN_PRESETS[section.columns].weights} />
                <select
                  aria-label={`Columns for ${section.heading}`}
                  className="input h-10 w-40"
                  value={section.columns}
                  disabled={section.kind === 'summary'}
                  onChange={(event) => setColumns(section.id, event.target.value as ColumnPreset)}
                >
                  {Object.entries(COLUMN_PRESETS).map(([value, preset]) => (
                    <option key={value} value={value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </Group>
        </>
      )}

      {tab === 'type' && (
        <>
          <Group title="Typeface">
            <SelectField
              label="Body font"
              value={typography.fontFamily}
              options={Object.entries(FONT_STACKS).map(([value, stack]) => ({ value, label: stack.label }))}
              onChange={(value) => setTypography('fontFamily', value as FontFamilyKey)}
            />
            <SelectField
              label="Heading and name font"
              value={typography.headingFont ?? 'same'}
              options={[{ value: 'same', label: 'Same as body' }, ...Object.entries(FONT_STACKS).map(([value, stack]) => ({ value, label: stack.label }))]}
              onChange={(value) => setTypography('headingFont', value as FontFamilyKey | 'same')}
            />
          </Group>
          <Group title="Sizes">
            <RangeField label="Body text" value={typography.bodySize} min={8} max={14} step={0.1} unit="pt" onChange={(value) => setTypography('bodySize', value)} />
            <RangeField label="Section headings" value={typography.headingSize} min={9} max={28} step={0.5} unit="pt" onChange={(value) => setTypography('headingSize', value)} />
            <RangeField label="Name" value={typography.nameSize} min={16} max={44} step={1} unit="pt" onChange={(value) => setTypography('nameSize', value)} />
          </Group>
        </>
      )}

      {tab === 'spacing' && (
        <Group title="Rhythm" hint="Generous spacing makes a resume easier to scan.">
          <RangeField label="Between sections" value={layout.sectionGap} min={0} max={32} step={1} unit=" px" onChange={(value) => setLayout('sectionGap', value)} />
          <RangeField label="Between bullets" value={layout.bulletGap} min={0} max={12} step={1} unit=" px" onChange={(value) => setLayout('bulletGap', value)} />
          <RangeField label="Line height" value={layout.lineHeight} min={1} max={2} step={0.05} onChange={(value) => setLayout('lineHeight', value)} />
        </Group>
      )}

      {tab === 'color' && (
        <Group title="Palette" hint="Body text should stay dark for readability and ATS contrast checks.">
          <ColorField label="Accent" value={typography.accentColor} swatches={SWATCHES} onChange={(value) => setTypography('accentColor', value)} />
          <ColorField label="Body text" value={typography.textColor} swatches={['#1E2229', '#12201C', '#2B2B2B', '#1F2937']} onChange={(value) => setTypography('textColor', value)} />
        </Group>
      )}

      {tab === 'background' && (
        <Group title="Page background" hint="Applies to the resume page itself. Subtle tints and accents print well and never affect the text applicants systems read.">
          <div className="grid grid-cols-3 gap-3">
            {BACKGROUNDS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={style.pageBackground === option.value}
                onClick={() => setStyle('pageBackground', option.value)}
                className={`rounded-xl border p-2 text-left transition ${style.pageBackground === option.value ? 'border-brand ring-2 ring-brand/30' : 'border-line hover:bg-linen'}`}
              >
                <span
                  className="relative mb-2 block h-20 overflow-hidden rounded-md border border-line"
                  style={{ background: option.swatch(typography.accentColor) }}
                >
                  {option.value === 'band' && <span className="absolute inset-x-0 top-0 h-2" style={{ background: typography.accentColor }} />}
                  {option.value === 'edge' && <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: typography.accentColor }} />}
                  <span className="absolute inset-x-3 top-5 h-1 rounded bg-ink/15" />
                  <span className="absolute inset-x-3 top-8 h-1 rounded bg-ink/10" />
                  <span className="absolute inset-x-3 top-11 h-1 w-2/3 rounded bg-ink/10" />
                </span>
                <span className="block text-xs font-semibold">{option.label}</span>
              </button>
            ))}
          </div>
        </Group>
      )}

      {tab === 'sections' && (
        <Group title="Section styling" hint="Choose a section, then change how its items are listed, aligned and spaced. Skills can be a list, grid, inline line or chips.">
          <SelectField
            label="Section"
            value={sectionId || sections[0]?.id || ''}
            options={sections.map((section) => ({ value: section.id, label: section.heading || 'Untitled section' }))}
            onChange={setSectionId}
          />
          {sections.find((section) => section.id === (sectionId || sections[0]?.id)) && (
            <SectionFormatControls
              key={sectionId || sections[0]?.id}
              section={sections.find((section) => section.id === (sectionId || sections[0]?.id))!}
            />
          )}
        </Group>
      )}

      {tab === 'header' && (
        <Group title="Header">
          <SegmentedField
            label="Layout"
            value={style.headerLayout}
            options={[
              { value: 'stack', label: 'Stacked' },
              { value: 'split', label: 'Letterhead' }
            ]}
            onChange={(value) =>
  update((draft) => {
    draft.style.headerLayout = value as HeaderLayout
    draft.header = undefined
  })
}
          />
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
          <SegmentedField
            label="Alignment"
            value={style.headerAlign}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Centered' }
            ]}
            onChange={(value) => setStyle('headerAlign', value as StyleConfig['headerAlign'])}
          />
          <SegmentedField
            label="Headline position"
            value={style.headlineInline ? 'inline' : 'below'}
            options={[
              { value: 'inline', label: 'Beside name' },
              { value: 'below', label: 'Below name' }
            ]}
            onChange={(value) => setStyle('headlineInline', value === 'inline')}
          />
          <SegmentedField
            label="Background"
            value={style.banner ? 'banner' : 'plain'}
            options={[
              { value: 'plain', label: 'Plain' },
              { value: 'banner', label: 'Color banner' }
            ]}
            onChange={(value) => setStyle('banner', value === 'banner')}
          />
          <SegmentedField
            label="Contact text weight"
            value={style.contactWeight}
            options={[
              { value: 'regular', label: 'Regular' },
              { value: 'bold', label: 'Bold' }
            ]}
            onChange={(value) => setStyle('contactWeight', value as TextWeight)}
          />
          <SegmentedField
            label="Contact style"
            value={style.contactStyle}
            options={[
              { value: 'default', label: 'Simple' },
              { value: 'ledger', label: 'Ledger' }
            ]}
            onChange={(value) => setStyle('contactStyle', value as ContactStyle)}
          />
          <SegmentedField
            label="Name style"
            value={style.nameStyle}
            options={[
              { value: 'normal', label: 'Bold' },
              { value: 'split', label: 'Bold + light' }
            ]}
            onChange={(value) => setStyle('nameStyle', value as NameStyle)}
          />
          <SegmentedField
            label="Name capitals"
            value={style.nameCase}
            options={[
              { value: 'normal', label: 'As typed' },
              { value: 'upper', label: 'UPPERCASE' }
            ]}
            onChange={(value) => setStyle('nameCase', value as NameCase)}
          />
          <SegmentedField
            label="Contact separator"
            value={style.separator}
            options={[
              { value: 'pipe', label: '|' },
              { value: 'dot', label: '•' },
              { value: 'slash', label: '/' }
            ]}
            onChange={(value) => setStyle('separator', value as SeparatorStyle)}
          />
        </Group>
      )}

      {tab === 'icons' && (
        <Group title="Icons" hint="Icons are drawn as vector graphics, so they never change the text that applicant systems read.">
          <SegmentedField
            label="Section icons"
            value={style.sectionIcons ? 'on' : 'off'}
            options={[
              { value: 'on', label: 'Show' },
              { value: 'off', label: 'Hide' }
            ]}
            onChange={(value) => setStyle('sectionIcons', value === 'on')}
          />
          <SegmentedField
            label="Contact icons"
            value={style.contactIcons ? 'on' : 'off'}
            options={[
              { value: 'on', label: 'Show' },
              { value: 'off', label: 'Hide' }
            ]}
            onChange={(value) => setStyle('contactIcons', value === 'on')}
          />
          <SegmentedField
            label="Icon color"
            value={style.iconTone}
            options={[
              { value: 'accent', label: 'Accent' },
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' }
            ]}
            onChange={(value) => setStyle('iconTone', value as IconTone)}
          />
          <SegmentedField
            label="Icon line weight"
            value={style.iconWeight}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'regular', label: 'Regular' },
              { value: 'bold', label: 'Bold' }
            ]}
            onChange={(value) => setStyle('iconWeight', value as IconWeight)}
          />
        </Group>
      )}

      {tab === 'headings' && (
        <Group title="Section headings">
          <ChoiceGrid
            label="Style"
            columns={4}
            value={style.headingStyle}
            options={[
              { value: 'rule', label: 'Line' },
              { value: 'tab', label: 'Tab' },
              { value: 'overline', label: 'Over' },
              { value: 'bar', label: 'Bar' },
              { value: 'side', label: 'Side' },
              { value: 'double', label: 'Frame' },
              { value: 'plain', label: 'None' }
            ]}
            onChange={(value) => setStyle('headingStyle', value as HeadingStyle)}
          />
          <SegmentedField
            label="Letter spacing"
            value={style.headingTracking}
            options={[
              { value: 'normal', label: 'Normal' },
              { value: 'wide', label: 'Wide' }
            ]}
            onChange={(value) => setStyle('headingTracking', value as HeadingTracking)}
          />
          <SegmentedField
            label="Weight"
            value={style.headingWeight}
            options={[
              { value: 'bold', label: 'Bold' },
              { value: 'semibold', label: 'Semibold' },
              { value: 'regular', label: 'Regular' }
            ]}
            onChange={(value) => setStyle('headingWeight', value as HeadingWeight)}
          />
          <SegmentedField
            label="Entry titles"
            value={style.titleWeight}
            options={[
              { value: 'bold', label: 'Bold' },
              { value: 'regular', label: 'Regular' }
            ]}
            onChange={(value) => setStyle('titleWeight', value as TitleWeight)}
          />
          <SegmentedField
            label="Bullet color"
            value={style.bulletColor}
            options={[
              { value: 'text', label: 'Text' },
              { value: 'muted', label: 'Soft grey' },
              { value: 'accent', label: 'Accent' }
            ]}
            onChange={(value) => setStyle('bulletColor', value as BulletColor)}
          />
          <SegmentedField
            label="Capitalisation"
            value={style.headingCase}
            options={[
              { value: 'upper', label: 'UPPERCASE' },
              { value: 'title', label: 'As typed' }
            ]}
            onChange={(value) => setStyle('headingCase', value as StyleConfig['headingCase'])}
          />
          <SegmentedField
            label="Bullet marker"
            value={style.bullet}
            options={[
              { value: 'disc', label: '• Dot' },
              { value: 'dash', label: '– Dash' },
              { value: 'arrow', label: '› Arrow' },
              { value: 'none', label: 'None' }
            ]}
            onChange={(value) => setStyle('bullet', value as BulletStyle)}
          />
        </Group>
      )}
    </Inspector>
  )
}
