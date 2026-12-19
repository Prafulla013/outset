'use client'

import { useEffect, useRef, useState } from 'react'
import { useStudio } from '@/lib/store'
import { Icon } from './Icons'

interface SaveButtonProps {
  label?: string
  size?: 'sm' | 'md'
  primary?: boolean
}

export function SaveButton({ label = 'Save', size = 'md', primary = false }: SaveButtonProps) {
  const saveNow = useStudio((state) => state.saveNow)
  const [phase, setPhase] = useState<'idle' | 'saving' | 'done'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const click = async () => {
    setPhase('saving')
    await saveNow()
    setPhase('done')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase('idle'), 2200)
  }

  const height = size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm'
  const tone =
    phase === 'done'
      ? 'border-emerald-600 bg-emerald-600 text-white'
      : primary
        ? 'border-brand bg-brand text-white hover:bg-brand-deep'
        : 'border-line bg-white text-ink hover:bg-linen'

  return (
    <button
      type="button"
      onClick={() => void click()}
      disabled={phase === 'saving'}
      aria-live="polite"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-semibold transition active:scale-[0.98] ${height} ${tone}`}
    >
      <Icon name={phase === 'done' ? 'check' : 'save'} size={size === 'sm' ? 14 : 16} />
      {phase === 'done' ? 'Saved' : phase === 'saving' ? 'Saving…' : label}
    </button>
  )
}

export function SaveStatus() {
  const saveState = useStudio((state) => state.saveState)
  const savedAt = useStudio((state) => state.savedAt)

  const text =
    saveState === 'saving'
      ? 'Saving…'
      : savedAt
        ? `Saved ${new Date(savedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
        : 'Not saved yet'

  return (
    <span
      title="Kept in this browser only. If the tab closes by accident, reopen Outset within 2 minutes to recover your work. Download a PDF or .resume file to keep it for good."
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink/65"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${saveState === 'saving' ? 'bg-gold' : savedAt ? 'bg-emerald-500' : 'bg-ink/25'}`} />
      {text}
    </span>
  )
}
