import { flushSync } from 'react-dom'
import { applyCompression, findCompression, pagesFor } from './auto-fit'
import { countPdfPages } from './ats'
import { PAGE_PX } from './constants'
import { renderPdf } from './pdf/client'
import { useStudio } from './store'
import type { FitSettings, ResumeDocument } from '@/types/resume'

export type AdjustTarget = 'smart' | 1 | 2

const SMART_LIMIT = 0.25
const VERIFY_ATTEMPTS = 6

export interface Measure {
  pages: number
  lastFill: number
  capacity: number
}

export function measureContent(doc: ResumeDocument): Measure | null {
  const node = document.getElementById('resume-content')
  if (!node) return null
  const pad = doc.layout.marginIn * 96
  const capacity = PAGE_PX[doc.layout.pageSize].height - pad * 2
  const content = Math.max(0, node.offsetHeight - pad * 2)
  const pages = pagesFor(content, capacity)
  return { pages, lastFill: content - (pages - 1) * capacity, capacity }
}

const withSettings = (doc: ResumeDocument, settings: FitSettings): ResumeDocument => ({ ...doc, layout: settings.layout, typography: settings.typography })

const pdfPages = async (doc: ResumeDocument) => countPdfPages(await renderPdf(doc))

export async function autoAdjust(target: AdjustTarget): Promise<string> {
  const original = useStudio.getState().doc
  const base: FitSettings = { layout: original.layout, typography: original.typography }

  const measureDom = (settings: FitSettings) => {
    flushSync(() => {
      useStudio.setState({ doc: withSettings(original, settings) })
    })
    return measureContent(withSettings(original, settings))
  }

  const initial = measureDom(base)
  useStudio.setState({ doc: original })
  if (!initial) return 'Open the preview first, then try again.'

  const currentPages = Math.max(initial.pages, await pdfPages(original))

  let goal: number
  if (target === 'smart') {
    if (currentPages <= 1) return 'Your resume already fits on one page.'
    const spill = initial.lastFill / initial.capacity
    if (spill > SMART_LIMIT && currentPages === initial.pages) return `This resume genuinely needs ${currentPages} pages. Nothing is spilling over by just a few lines.`
    goal = currentPages - 1
  } else {
    goal = target
    if (currentPages <= goal) return `Already within ${goal} page${goal === 1 ? '' : 's'}.`
  }

  const search = findCompression(base, goal, (settings) => {
    const measured = measureDom(settings)
    return measured ? measured.pages : 99
  })
  useStudio.setState({ doc: original })

  if (!search.fitted) return `Could not fit ${goal} page${goal === 1 ? '' : 's'} without making the text too small. Try trimming some content.`

  let level = search.level
  let result = applyCompression(base, level)
  for (let attempt = 0; attempt < VERIFY_ATTEMPTS; attempt += 1) {
    if ((await pdfPages(withSettings(original, result))) <= goal) {
      useStudio.getState().update((draft) => {
        draft.layout = result.layout
        draft.typography = result.typography
      })
      return `Adjusted to ${goal} page${goal === 1 ? '' : 's'}: body text ${result.typography.bodySize}pt, line height ${result.layout.lineHeight}.`
    }
    level = Math.min(1, level + 0.04)
    result = applyCompression(base, level)
  }
  return 'Could not confirm the fit in the exported PDF. Try trimming some content.'
}
