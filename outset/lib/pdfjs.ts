let cached: Promise<typeof import('pdfjs-dist')> | null = null

export const STANDARD_FONTS = '/standard_fonts/'

export function loadPdfjs() {
  if (!cached) {
    cached = import('pdfjs-dist').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
      return pdfjs
    })
  }
  return cached
}
