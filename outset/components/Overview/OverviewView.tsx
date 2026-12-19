'use client'

import { useState } from 'react'
import { Icon, type IconName } from '@/components/ui/Icons'
import type { View } from '@/components/Rail'
import { importResumeFile } from '@/lib/file-handler'
import { useStudio } from '@/lib/store'

const POINTS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'lock', title: 'Private by design', body: 'Your resume is built and kept in this browser. Nothing is sent to a server and no account is needed.' },
  { icon: 'save', title: 'A safety net, not storage', body: 'If a tab closes by accident, reopen Outset on the same browser within 2 minutes and your work is waiting. After that it is cleared.' },
  { icon: 'download', title: 'Your file, your copy', body: 'Download a PDF to apply, and a .resume file to continue later. Upload it here any time to pick up where you stopped.' }
]

export function OverviewView({ onOpen }: { onOpen: (view: View) => void }) {
  const load = useStudio((state) => state.load)
  const startFresh = useStudio((state) => state.startFresh)
  const setNotice = useStudio((state) => state.setNotice)
  const [dragging, setDragging] = useState(false)

  const importFile = async (file: File | undefined) => {
    if (!file) return
    try {
      load(await importResumeFile(file))
      setNotice(`Opened ${file.name}`)
      onOpen('write')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Import failed')
    }
  }

  const reset = () => {
    if (!window.confirm('Reset to the default design and sample content? Anything you have not downloaded will be lost.')) return
    startFresh()
    onOpen('write')
  }

  return (
    <div className="min-w-0 flex-1 overflow-y-auto px-10 py-10">
      <div className="mx-auto max-w-5xl">
        <section className="relative mb-10 overflow-hidden rounded-2xl bg-gradient-to-br from-ink via-[#1B3556] to-brand-deep px-12 py-12 text-white shadow-lift">
          <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(rgb(255 255 255 / 0.25) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-gold/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-56 w-56 rounded-full border border-white/10" />
          <span className="inline-block rounded-xl bg-white px-5 py-3 shadow-card">
            <img src="/outset-logo.png" alt="Outset" className="h-10 w-auto" />
          </span>
          <h1 className="mt-8 max-w-2xl font-display text-[46px] leading-[1.08] tracking-tight">
            Start strong. Build a resume that gets read.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/70">
            Choose a design, see the finished resume instantly, then make it yours. Free, accountless and ATS aware.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn h-12 border-transparent bg-white px-6 text-ink hover:bg-white/90" onClick={() => onOpen('write')}>
              <Icon name="pen" size={18} />
              Continue editing
            </button>
            <label
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                void importFile(event.dataTransfer.files[0])
              }}
              className={`inline-flex h-12 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-6 text-sm font-semibold transition ${
                dragging ? 'border-gold bg-white/15' : 'border-white/35 hover:bg-white/10'
              }`}
            >
              <Icon name="upload" size={18} />
              Upload a .resume file
              <input
                type="file"
                className="sr-only"
                accept=".resume,.json,application/json"
                onChange={(event) => {
                  void importFile(event.target.files?.[0])
                  event.target.value = ''
                }}
              />
            </label>
            <button type="button" className="btn h-12 border-white/25 bg-transparent px-5 text-white hover:bg-white/10" onClick={reset}>
              Start over
            </button>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-3">
          {POINTS.map((point) => (
            <article key={point.title} className="surface p-6">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand-soft text-brand">
                <Icon name={point.icon} size={20} />
              </span>
              <h2 className="mt-4 font-display text-xl tracking-tight">{point.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{point.body}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
