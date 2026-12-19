'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { SIDEBAR_RATIO, hasSidebar } from '@/lib/layout'
import { renderPdf } from '@/lib/pdf/client'
import { readGeometry, type PageGeometry } from '@/lib/pdf/geometry'
import { lastPageLineCount } from '@/lib/pdf/preview'
import { STANDARD_FONTS, loadPdfjs } from '@/lib/pdfjs'
import type { ResumeDocument } from '@/types/resume'

const DEBOUNCE_MS = 380

export interface PdfPreview {
  pdf: PDFDocumentProxy | null
  pages: number
  spill: number
  busy: boolean
  error: string
  geometry: PageGeometry[] | null
  snapshot: ResumeDocument | null
}

export function usePdfPreview(doc: ResumeDocument): PdfPreview {
  const [state, setState] = useState<PdfPreview>({ pdf: null, pages: 1, spill: 0, busy: true, error: '', geometry: null, snapshot: null })
  const latest = useRef(doc)
  const generation = useRef(0)
  const live = useRef<PDFDocumentProxy | null>(null)
  const key = useMemo(() => JSON.stringify({ ...doc, meta: undefined }), [doc])

  latest.current = doc

  useEffect(() => {
    const run = generation.current + 1
    generation.current = run
    setState((previous) => ({ ...previous, busy: true }))

    const timer = setTimeout(async () => {
      try {
        const snapshot = latest.current
        const blob = await renderPdf(snapshot)
        const pdfjs = await loadPdfjs()
        const data = new Uint8Array(await blob.arrayBuffer())
        const next = await pdfjs.getDocument({ data, standardFontDataUrl: STANDARD_FONTS }).promise
        if (run !== generation.current) {
          void next.destroy()
          return
        }
        const spill = next.numPages > 1 ? await lastPageLineCount(next, hasSidebar(snapshot) ? SIDEBAR_RATIO : null, snapshot.style.structure === 'sidebar-right') : 0
        const geometry = await readGeometry(next, snapshot).catch(() => null)
        if (run !== generation.current) {
          void next.destroy()
          return
        }
        const previous = live.current
        live.current = next
        setState({ pdf: next, pages: next.numPages, spill, busy: false, error: '', geometry, snapshot })
        if (previous) setTimeout(() => void previous.destroy(), 1500)
      } catch (error) {
        if (run === generation.current) {
          setState((previous) => ({ ...previous, busy: false, error: error instanceof Error ? error.message : 'Preview failed' }))
        }
      }
    }, DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [key])

  useEffect(
    () => () => {
      void live.current?.destroy()
    },
    []
  )

  return state
}
