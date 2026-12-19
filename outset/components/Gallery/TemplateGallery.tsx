'use client'

import { useMemo, useState } from 'react'
import { Icon } from '@/components/ui/Icons'
import { SearchField } from '@/components/ui/Controls'
import { createDefaultDocument } from '@/lib/defaults'
import { contentSignature, isPristineSample, sampleContent } from '@/lib/samples'
import { applyTemplate, inFilter, searchTemplates, TEMPLATES, type GalleryFilter, type TemplatePreset } from '@/lib/templates'
import { useStudio } from '@/lib/store'
import type { ResumeDocument, TemplateCategory } from '@/types/resume'
import type { View } from '@/components/Rail'
import { TemplateThumb } from './TemplateThumb'

type Filter = GalleryFilter
type Source = 'sample' | 'mine'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All designs' },
  { value: 'special', label: 'Special' },
  { value: 'bw', label: 'Black and white' },
  { value: 'sidebar', label: 'Sidebar' },
  { value: 'timeline', label: 'Timeline' },
  { value: 'classic', label: 'Classic' },
  { value: 'modern', label: 'Modern' },
  { value: 'creative', label: 'Creative' },
  { value: 'simple', label: 'Simple' }
]

export function TemplateGallery({ onView }: { onView: (view: View) => void }) {
  const doc = useStudio((state) => state.doc)
  const update = useStudio((state) => state.update)
  const setNotice = useStudio((state) => state.setNotice)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [source, setSource] = useState<Source>('sample')
  const [pending, setPending] = useState<TemplatePreset | null>(null)

  const samples = useMemo(() => {
    const base = createDefaultDocument()
    const shell = { ...base, layout: { ...base.layout, pageSize: doc.layout.pageSize } }
    return Object.fromEntries(
      (['modern', 'creative', 'classic', 'simple', 'special'] as TemplateCategory[]).map((category) => {
        const content = sampleContent(category)
        return [category, { ...shell, basics: content.basics, sections: content.sections }]
      })
    ) as Record<TemplateCategory, ResumeDocument>
  }, [doc.layout.pageSize])

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((item) => [item.value, TEMPLATES.filter((preset) => inFilter(preset, item.value)).length])),
    []
  )

  const visible = searchTemplates(query).filter((preset) => inFilter(preset, filter))

  const apply = (preset: TemplatePreset, withSample: boolean) => {
    update((draft) => {
      const next = applyTemplate(draft, preset)
      draft.style = next.style
      draft.typography = next.typography
      draft.layout = next.layout
      draft.header = undefined
      if (withSample) {
        const content = sampleContent(preset.category)
        draft.basics = content.basics
        draft.sections = content.sections
        draft.meta.contentHash = contentSignature(content)
      }
    })
    setPending(null)
    setNotice(withSample ? `${preset.name} applied with sample content` : `${preset.name} applied to your content`)
    if (withSample) onView('write')
  }

  const choose = (preset: TemplatePreset) => {
    if (isPristineSample(doc)) apply(preset, true)
    else setPending(preset)
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="border-b border-line bg-white/80 px-8 pb-5 pt-6 backdrop-blur-md">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[34px] leading-tight tracking-tight">Designs</h1>
            <p className="mt-1 text-sm text-ink/55">{TEMPLATES.length} designs, each with its own layout and typeface. Your content never changes.</p>
          </div>
          <button type="button" className="btn btn-primary h-11 px-5" onClick={() => onView('write')}>
            <Icon name="pen" size={16} />
            Back to editing
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="w-full max-w-sm">
            <SearchField value={query} onChange={setQuery} placeholder="Search by name, color or style" />
          </div>
          <div className="flex rounded-lg bg-linen p-1" role="group" aria-label="Preview content">
            {(['sample', 'mine'] as Source[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={source === value}
                onClick={() => setSource(value)}
                className={`h-9 rounded-md px-4 text-sm font-semibold transition ${source === value ? 'bg-white text-brand shadow-card' : 'text-ink/55 hover:text-ink'}`}
              >
                {value === 'sample' ? 'Sample content' : 'My resume'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                filter === item.value ? 'border-brand bg-brand text-white' : 'border-line bg-white text-ink/65 hover:bg-linen'
              }`}
            >
              {item.label}
              <span className={`text-xs ${filter === item.value ? 'text-white/70' : 'text-ink/40'}`}>{counts[item.value]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-8 py-8">
        {visible.length === 0 && (
          <div className="grid place-items-center py-24 text-center">
            <p className="font-display text-2xl">No designs match “{query}”</p>
            <p className="mt-1 text-sm text-ink/55">Try a color, a font style such as serif, or a word like banner or compact.</p>
          </div>
        )}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-x-8 gap-y-10">
          {visible.map((preset) => {
            const selected = doc.style.template === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => choose(preset)}
                className="group text-left [contain-intrinsic-size:auto_400px] [content-visibility:auto]"
              >
                <span
                  className={`relative block overflow-hidden rounded-lg bg-white transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift ${
                    selected ? 'shadow-lift ring-2 ring-brand' : 'shadow-card ring-1 ring-line'
                  }`}
                >
                  <TemplateThumb doc={source === 'mine' ? doc : samples[preset.category]} preset={preset} width={240} />
                  {selected && (
                    <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white shadow-card">
                      <Icon name="check" size={13} />
                      In use
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 grid place-items-center bg-gradient-to-t from-ink/60 to-transparent pb-4 pt-14 opacity-0 transition group-hover:opacity-100">
                    <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink">Apply this design</span>
                  </span>
                </span>
                <span className="mt-3 block px-0.5">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-[15px] font-semibold">{preset.name}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">{preset.category}</span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink/55">{preset.summary}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      {pending && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-6 backdrop-blur-sm" onClick={() => setPending(null)}>
          <div role="dialog" aria-modal="true" aria-label={`Apply ${pending.name}`} className="w-full max-w-md rounded-2xl bg-white p-7 shadow-lift" onClick={(event) => event.stopPropagation()}>
            <h2 className="font-display text-2xl tracking-tight">Apply {pending.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/60">
              You have edited your resume. Choose whether to keep your own content or preview this design with its complete sample resume.
            </p>
            <div className="mt-6 space-y-3">
              <button type="button" className="btn btn-primary h-12 w-full" onClick={() => apply(pending, false)}>
                Keep my content
              </button>
              <button type="button" className="btn h-12 w-full" onClick={() => apply(pending, true)}>
                Replace with sample content
              </button>
              <button type="button" className="h-10 w-full text-sm font-semibold text-ink/55 hover:text-ink" onClick={() => setPending(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
