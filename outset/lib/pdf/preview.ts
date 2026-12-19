import type { PDFDocumentProxy } from 'pdfjs-dist'

const ROW_TOLERANCE = 4

const countRows = (positions: number[]) => {
  const sorted = [...positions].sort((a, b) => b - a)
  let rows = 0
  let anchor = Infinity
  for (const y of sorted) {
    if (rows === 0 || anchor - y > ROW_TOLERANCE) {
      rows += 1
      anchor = y
    }
  }
  return rows
}

export async function lastPageLineCount(pdf: PDFDocumentProxy, sidebarRatio: number | null, sidebarRight: boolean) {
  const page = await pdf.getPage(pdf.numPages)
  const { width } = page.getViewport({ scale: 1 })
  const content = await page.getTextContent()
  const points: { x: number; y: number }[] = []
  for (const item of content.items) {
    if ('str' in item && item.str.trim()) points.push({ x: item.transform[4], y: item.transform[5] })
  }

  if (sidebarRatio === null) return countRows(points.map((point) => point.y))

  const edge = width * sidebarRatio
  const isSide = (x: number) => (sidebarRight ? x >= width - edge : x < edge)
  const side = points.filter((point) => isSide(point.x)).map((point) => point.y)
  const main = points.filter((point) => !isSide(point.x)).map((point) => point.y)
  return Math.max(countRows(side), countRows(main))
}
