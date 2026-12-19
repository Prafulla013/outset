'use client'

import { useEffect, useRef } from 'react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'

interface PageCanvasProps {
  pdf: PDFDocumentProxy
  number: number
  zoom: number
}

export function PageCanvas({ pdf, number, zoom }: PageCanvasProps) {
  const visible = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let cancelled = false
    let task: RenderTask | null = null

    const draw = async () => {
      const page = await pdf.getPage(number)
      if (cancelled) return
      const ratio = window.devicePixelRatio || 1
      const viewport = page.getViewport({ scale: zoom * (96 / 72) * ratio })
      const buffer = document.createElement('canvas')
      buffer.width = Math.floor(viewport.width)
      buffer.height = Math.floor(viewport.height)
      const context = buffer.getContext('2d')
      if (!context) return
      task = page.render({ canvasContext: context, viewport })
      try {
        await task.promise
      } catch {
        return
      }
      const target = visible.current
      if (cancelled || !target) return
      target.width = buffer.width
      target.height = buffer.height
      target.style.width = `${buffer.width / ratio}px`
      target.style.height = `${buffer.height / ratio}px`
      target.getContext('2d')?.drawImage(buffer, 0, 0)
    }

    void draw()
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [pdf, number, zoom])

  return <canvas ref={visible} className="block" role="img" aria-label={`Resume page ${number}`} />
}
