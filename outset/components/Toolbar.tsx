'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icons'
import { SaveButton, SaveStatus } from '@/components/ui/SaveButton'
import { autoAdjust, type AdjustTarget } from '@/lib/auto-adjust'
import { buildDocx } from '@/lib/export-docx'
import { downloadBlob, exportJsonResume, exportResumeFile, fileStem } from '@/lib/file-handler'
import { renderPdf } from '@/lib/pdf/client'
import { useStudio } from '@/lib/store'
import type { View } from './Rail'

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

export function Toolbar({ view, onView }: { view: View; onView: (view: View) => void }) {
  const doc = useStudio((state) => state.doc)
  const pageCount = useStudio((state) => state.pageCount)
  const canUndo = useStudio((state) => state.past.length > 0)
  const canRedo = useStudio((state) => state.future.length > 0)
  const update = useStudio((state) => state.update)
  const undo = useStudio((state) => state.undo)
  const redo = useStudio((state) => state.redo)
  const setNotice = useStudio((state) => state.setNotice)
  const [target, setTarget] = useState<AdjustTarget>('smart')
  const [busy, setBusy] = useState(false)
  const [adjusting, setAdjusting] = useState(false)
  const menu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || isTypingTarget(event.target)) return
      const key = event.key.toLowerCase()
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault()
        undo()
      } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault()
        redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.removeAttribute('open')
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const closeMenu = () => menu.current?.removeAttribute('open')

  const fit = async () => {
    setAdjusting(true)
    try {
      setNotice(await autoAdjust(target))
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Auto adjust failed')
    } finally {
      setAdjusting(false)
    }
  }

  const runFit = () => {
    if (view === 'home' || view === 'templates') {
      onView('write')
      setTimeout(() => void fit(), 120)
    } else {
      void fit()
    }
  }

  const download = async (kind: 'pdf' | 'docx') => {
    closeMenu()
    setBusy(true)
    try {
      const current = useStudio.getState().doc
      const blob = kind === 'pdf' ? await renderPdf(current) : await buildDocx(current)
      downloadBlob(blob, `${fileStem(current)}.${kind}`)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Export failed')
    } finally {
      setBusy(false)
    }
  }

  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition hover:bg-linen'

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center gap-4 border-b border-line bg-white/80 px-6 backdrop-blur-md">
      <input
        aria-label="Resume name"
        className="h-10 w-64 rounded-lg border border-transparent bg-transparent px-2 font-display text-xl tracking-tight transition hover:border-line focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
        value={doc.meta.title}
        onChange={(event) => update((draft) => { draft.meta.title = event.target.value }, 'meta.title')}
      />
      <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold tabular-nums text-brand">
        {pageCount} page{pageCount === 1 ? '' : 's'}
      </span>
      <SaveStatus />

      <div className="ml-auto flex items-center gap-2">
        <button type="button" className="btn-icon" disabled={!canUndo} onClick={undo} aria-label="Undo">
          <Icon name="undo" />
        </button>
        <button type="button" className="btn-icon" disabled={!canRedo} onClick={redo} aria-label="Redo">
          <Icon name="redo" />
        </button>

        <SaveButton label="Save" />

        <div className="mx-1 h-6 w-px bg-line" />

        <div className="flex overflow-hidden rounded-lg border border-line bg-white">
          <button type="button" disabled={adjusting} className="flex items-center gap-2 px-4 text-sm font-semibold transition hover:bg-brand-soft hover:text-brand disabled:opacity-60" onClick={runFit}>
            <Icon name="wand" size={16} />
            {adjusting ? 'Adjusting…' : 'Auto adjust'}
          </button>
          <select
            aria-label="Auto adjust target"
            className="h-10 cursor-pointer border-l border-line bg-transparent pl-3 pr-1 text-sm font-medium text-ink/70 focus:outline-none"
            value={String(target)}
            onChange={(event) => setTarget(event.target.value === 'smart' ? 'smart' : (Number(event.target.value) as 1 | 2))}
          >
            <option value="smart">Smart</option>
            <option value="1">Fit 1 page</option>
            <option value="2">Fit 2 pages</option>
          </select>
        </div>

        <details ref={menu} className="relative">
          <summary className="btn btn-primary cursor-pointer list-none px-5">
            <Icon name="download" size={16} />
            {busy ? 'Working…' : 'Export'}
          </summary>
          <div className="surface absolute right-0 mt-2 w-64 p-1.5 shadow-lift">
            <button type="button" className={item} onClick={() => void download('pdf')}>
              <Icon name="file" size={16} className="text-brand" />
              PDF document
            </button>
            <button type="button" className={item} onClick={() => void download('docx')}>
              <Icon name="doc" size={16} className="text-brand" />
              Word document
            </button>
            <div className="my-1 border-t border-line" />
            <button type="button" className={item} onClick={() => { closeMenu(); exportResumeFile(doc) }}>
              <Icon name="download" size={16} className="text-ink/45" />
              Editable draft (.resume)
            </button>
            <button type="button" className={item} onClick={() => { closeMenu(); exportJsonResume(doc) }}>
              <Icon name="download" size={16} className="text-ink/45" />
              JSON Resume
            </button>
          </div>
        </details>
      </div>
    </header>
  )
}
