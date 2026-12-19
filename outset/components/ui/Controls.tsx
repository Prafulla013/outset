import type { CSSProperties, ReactNode } from 'react'
import { Icon, type IconName } from './Icons'

export function RangeField({ label, value, min, max, step, unit = '', onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (value: number) => void }) {
  const fill = `${((value - min) / (max - min)) * 100}%`
  return (
    <label className="block">
      <span className="field-label">
        <span>{label}</span>
        <output className="rounded bg-linen px-2 py-0.5 text-xs font-semibold tabular-nums text-ink">
          {value}
          {unit}
        </output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} style={{ '--fill': fill } as CSSProperties} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  )
}

interface Option {
  value: string
  label: string
}

export function SelectField({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="input" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function SegmentedField({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex gap-1 rounded-lg bg-linen p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`h-9 flex-1 rounded-md px-2 text-sm font-semibold transition ${
              value === option.value ? 'bg-white text-brand shadow-card' : 'text-ink/55 hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ChoiceGrid({ label, value, options, columns = 3, onChange }: { label: string; value: string; options: { value: string; label: string }[]; columns?: number; onChange: (value: string) => void }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`h-10 rounded-lg border px-2 text-sm font-semibold transition ${
              value === option.value ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-ink/60 hover:bg-linen hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function TextField({ label, value, placeholder, icon, onChange }: { label: string; value: string; placeholder?: string; icon?: IconName; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="field-label">
        <span className="flex items-center gap-2">
          {icon && <Icon name={icon} size={14} className="text-brand" />}
          {label}
        </span>
      </span>
      <input className="input" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function TextAreaField({ label, value, placeholder, rows = 4, onChange }: { label: string; value: string; placeholder?: string; rows?: number; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <textarea className="input resize-y" rows={rows} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function SearchField({ value, placeholder, onChange }: { value: string; placeholder: string; onChange: (value: string) => void }) {
  return (
    <label className="relative block">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex w-12 items-center justify-center text-ink/45">
        <Icon name="search" size={18} />
      </span>
      <input type="search" className="input" style={{ paddingLeft: '3rem' }} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export function ColorField({ label, value, swatches, onChange }: { label: string; value: string; swatches?: string[]; onChange: (value: string) => void }) {
  return (
    <div>
      <span className="field-label">
        <span>{label}</span>
        <output className="font-mono text-xs text-ink">{value.toUpperCase()}</output>
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {swatches?.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={`Use ${swatch}`}
            aria-pressed={swatch.toLowerCase() === value.toLowerCase()}
            onClick={() => onChange(swatch)}
            className={`h-8 w-8 rounded-full border-2 border-white transition hover:scale-110 ${
              swatch.toLowerCase() === value.toLowerCase() ? 'ring-2 ring-brand' : 'ring-1 ring-line'
            }`}
            style={{ background: swatch }}
          />
        ))}
        <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full ring-1 ring-line">
          <span className="absolute inset-0 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]" />
          <input type="color" value={value} onChange={(event) => onChange(event.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label="Custom color" />
        </label>
      </div>
    </div>
  )
}

export function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-b border-line py-6 first:pt-0 last:border-0">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-ink/70">{title}</h3>
        {hint && <p className="mt-1 text-xs leading-relaxed text-ink/50">{hint}</p>}
      </div>
      {children}
    </section>
  )
}
