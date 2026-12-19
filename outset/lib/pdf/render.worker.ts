import { createElement, type ReactElement } from 'react'
import { pdf, type DocumentProps } from '@react-pdf/renderer'
import { ResumePdf } from './ResumePdf'
import type { ResumeDocument } from '@/types/resume'

interface RenderRequest {
  id: number
  doc: ResumeDocument
}

self.onmessage = async (event: MessageEvent<RenderRequest>) => {
  const { id, doc } = event.data
  try {
    const element = createElement(ResumePdf, { doc }) as unknown as ReactElement<DocumentProps>
    const blob = await pdf(element).toBlob()
    self.postMessage({ id, blob })
  } catch (error) {
    self.postMessage({ id, error: error instanceof Error ? error.message : String(error) })
  }
}
