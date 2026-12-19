import type { ResumeDocument } from '@/types/resume'

interface Pending {
  resolve: (blob: Blob) => void
  reject: (error: Error) => void
}

let worker: Worker | null = null
let counter = 0
const pending = new Map<number, Pending>()

const failAll = (message: string) => {
  pending.forEach((entry) => entry.reject(new Error(message)))
  pending.clear()
  worker?.terminate()
  worker = null
}

const ensureWorker = () => {
  if (worker) return worker
  worker = new Worker(new URL('./render.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = (event: MessageEvent<{ id: number; blob?: Blob; error?: string }>) => {
    const entry = pending.get(event.data.id)
    if (!entry) return
    pending.delete(event.data.id)
    if (event.data.blob) entry.resolve(event.data.blob)
    else entry.reject(new Error(event.data.error ?? 'PDF render failed'))
  }
  worker.onerror = () => failAll('PDF worker crashed')
  return worker
}

const renderInWorker = (doc: ResumeDocument) =>
  new Promise<Blob>((resolve, reject) => {
    counter += 1
    pending.set(counter, { resolve, reject })
    ensureWorker().postMessage({ id: counter, doc })
  })

const renderOnMainThread = async (doc: ResumeDocument) => {
  const [{ pdf }, { ResumePdf }, { createElement }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./ResumePdf'),
    import('react')
  ])
  const element = createElement(ResumePdf, { doc }) as unknown as Parameters<typeof pdf>[0]
  return pdf(element).toBlob()
}

export async function renderPdf(doc: ResumeDocument): Promise<Blob> {
  try {
    return await renderInWorker(doc)
  } catch {
    return renderOnMainThread(doc)
  }
}
