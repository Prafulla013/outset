'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '@/components/ui/Icons'
import { autoAdjust, measureContent } from '@/lib/auto-adjust'
import { PAGE_PX } from '@/lib/constants'
import { useStudio } from '@/lib/store'
import { ArrangeLayer } from './ArrangeLayer'
import { PageCanvas } from './PageCanvas'
import { ResumePreview } from './ResumePreview'
import { useArrange } from './useArrange'
import { usePdfPreview } from './usePdfPreview'

const ZOOM_MIN = 0.4
const ZOOM_MAX = 1.4

export function PreviewPane() {
  const doc = useStudio((state) => state.doc)
  const setPageCount = useStudio((state) => state.setPageCount)
  const setNotice = useStudio((state) => state.setNotice)
  const [manual, setManual] = useState<number | null>(null)
  const [width, setWidth] = useState(640)
  const [adjusting, setAdjusting] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const preview = usePdfPreview(doc)
  const [arrangeOn, setArrangeOn] = useState(true)
  const [hover, setHover] = useState<string | null>(null)
  const pageRefs = useRef<(HTMLDivElement | null)[]>([])

  const page = PAGE_PX[doc.layout.pageSize]
  const fitZoom = Math.min(1.2, Math.max(ZOOM_MIN, (width - 80) / page.width))
  const zoom = manual ?? fitZoom
  const ready = Boolean(preview.pdf)
  const arrange = useArrange({ doc: preview.snapshot, geometry: preview.geometry, zoom, pageRefs, scroller })
  const showArrange = arrangeOn && ready && !preview.error && Boolean(preview.geometry) && Boolean(preview.snapshot)

  useLayoutEffect(() => {
    const node = scroller.current
    if (!node) return
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    setWidth(node.clientWidth)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (ready) {
      setPageCount(preview.pages)
      return
    }
    const estimate = measureContent(doc)
    if (estimate) setPageCount(estimate.pages)
  }, [ready, preview.pages, doc, setPageCount])

  const adjust = (delta: number) => setManual(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((zoom + delta) * 100) / 100)))

  const runAdjust = async () => {
    setAdjusting(true)
    try {
      setNotice(await autoAdjust('smart'))
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Auto adjust failed')
    } finally {
      setAdjusting(false)
    }
  }

  const sheetWidth = page.width * zoom
  const sheetHeight = page.height * zoom

  return (
    <div className="relative min-w-0 flex-1">
      <div ref={scroller} className="desk h-full overflow-auto px-10 pb-28 pt-16">
        {ready && preview.pdf ? (
          <div className="mx-auto flex flex-col items-center" style={{ width: sheetWidth }}>
            {Array.from({ length: preview.pages }, (_, index) => (
              <div key={index} className="w-full" style={{ marginTop: index === 0 ? 0 : 20 }}>
                <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55">
                  <span>Page {index + 1}</span>
                  <span>
                    {index + 1} of {preview.pages}
                  </span>
                </div>
                <div
                  ref={(node) => {
                    pageRefs.current[index] = node
                  }}
                  className="paper relative bg-white"
                  style={{ width: sheetWidth, minHeight: sheetHeight }}
                >
                  <PageCanvas pdf={preview.pdf!} number={index + 1} zoom={zoom} />
                  {showArrange && preview.geometry?.[index] && preview.snapshot && (
                    <ArrangeLayer
                      page={preview.geometry[index]}
                      scale={(zoom * 96) / 72}
                      doc={preview.snapshot}
                      api={arrange}
                      hover={hover}
                      setHover={setHover}
                      interactive={!preview.busy}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mx-auto" style={{ width: sheetWidth, height: sheetHeight }}>
            <div className="paper bg-white" style={{ width: page.width, transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
              <ResumePreview doc={doc} />
            </div>
          </div>
        )}
      </div>

      <div aria-hidden style={{ position: 'fixed', left: -10000, top: 0, visibility: 'hidden', pointerEvents: 'none' }}>
        <ResumePreview doc={doc} id="resume-content" />
      </div>

      <div className="glass absolute left-6 top-4 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold">
        <span className={`h-2 w-2 rounded-full ${preview.busy ? 'animate-pulse bg-gold' : preview.error ? 'bg-red-500' : 'bg-emerald-500'}`} />
        {preview.error ? 'Draft preview' : preview.busy ? 'Updating preview' : 'Exact preview'}
        <span className="text-ink/30">·</span>
        <span className="text-ink/60">
          {doc.layout.pageSize} · {ready ? preview.pages : '…'} page{preview.pages === 1 ? '' : 's'}
        </span>
      </div>

      {ready && preview.spill > 0 && preview.spill <= 8 && !preview.busy && (
        <div className="absolute bottom-5 left-6 flex max-w-md items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lift">
          <span>
            {preview.spill === 1 ? 'One line spills' : `${preview.spill} lines spill`} onto page {preview.pages}.
          </span>
          <button type="button" disabled={adjusting} onClick={() => void runAdjust()} className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-brand-soft disabled:opacity-60">
            {adjusting ? 'Adjusting…' : 'Auto adjust'}
          </button>
        </div>
      )}

      {arrange.drag && (
        <div
          className="pointer-events-none fixed z-50 max-w-60 truncate rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-white shadow-lift"
          style={{ left: arrange.pointer.x + 14, top: arrange.pointer.y + 14 }}
        >
          {arrange.drag.label}
        </div>
      )}

      <button
        type="button"
        aria-pressed={arrangeOn}
        onClick={() => setArrangeOn((value) => !value)}
        title="Show handles to move sections and header items directly on the page"
        className={`glass absolute bottom-5 right-44 flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition ${arrangeOn ? 'text-brand' : 'text-ink/55'}`}
      >
        <Icon name="grip" size={14} />
        Arrange on page: {arrangeOn ? 'On' : 'Off'}
      </button>

      <div className="glass absolute bottom-5 right-6 flex items-center rounded-full p-1">
        <button type="button" className="btn-icon h-8 w-8 rounded-full" onClick={() => adjust(-0.1)} aria-label="Zoom out">
          <Icon name="down" size={14} className="rotate-90" />
        </button>
        <button type="button" className="h-8 w-14 rounded-full text-center text-xs font-semibold tabular-nums hover:bg-linen" onClick={() => setManual(null)} aria-label="Fit to width">
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" className="btn-icon h-8 w-8 rounded-full" onClick={() => adjust(0.1)} aria-label="Zoom in">
          <Icon name="plus" size={14} />
        </button>
      </div>
    </div>
  )
}
