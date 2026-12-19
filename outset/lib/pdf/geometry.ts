import type { PDFDocumentProxy } from 'pdfjs-dist'
import { headerElements, resolveHeader, sidebarContactKeys, type HeaderElement } from '@/lib/header'
import { hasSidebar, pdfMetrics, placementOf } from '@/lib/layout'
import type { HeaderKey, ResumeDocument } from '@/types/resume'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface SectionSpot {
  id: string
  group: 'main' | 'side'
  heading: Rect
  region: Rect
}

export interface HeaderSpot {
  key: HeaderKey
  rect: Rect
}

export interface PageGeometry {
  index: number
  width: number
  height: number
  sections: SectionSpot[]
  header: HeaderSpot[]
  headerBottom: number
  sideBottom: number
  mainBounds: { left: number; right: number }
  sideBounds: { left: number; right: number }
}

interface Piece {
  text: string
  x: number
  base: number
  w: number
  h: number
}

const LINE_TOLERANCE = 2
const norm = (value: string) => value.replace(/\s+/g, '').toLowerCase()

const toLines = (pieces: Piece[]) => {
  const sorted = [...pieces].sort((a, b) => a.base - b.base || a.x - b.x)
  const lines: Piece[][] = []
  for (const piece of sorted) {
    const line = lines[lines.length - 1]
    if (line && Math.abs(line[0].base - piece.base) <= LINE_TOLERANCE) line.push(piece)
    else lines.push([piece])
  }
  return lines.map((line) => line.sort((a, b) => a.x - b.x))
}

const rectOf = (parts: Piece[]): Rect => {
  const x = Math.min(...parts.map((part) => part.x))
  const right = Math.max(...parts.map((part) => part.x + part.w))
  const h = Math.max(...parts.map((part) => part.h))
  const base = parts[0].base
  return { x, y: base - h * 0.85, w: right - x, h: h * 1.15 }
}

const findRuns = (lines: Piece[][], target: string): Rect[] => {
  const found: Rect[] = []
  if (!target) return found
  for (const line of lines) {
    for (let start = 0; start < line.length; start += 1) {
      let accumulated = ''
      for (let end = start; end < line.length; end += 1) {
        accumulated += norm(line[end].text)
        if (accumulated === target) {
          found.push(rectOf(line.slice(start, end + 1)))
          break
        }
        if (!target.startsWith(accumulated)) break
      }
    }
  }
  return found
}

const findPrefixRuns = (lines: Piece[][], target: string): Rect[] => {
  const found: Rect[] = []
  const minimum = Math.min(target.length - 1, Math.max(8, Math.floor(target.length * 0.5)))
  if (minimum < 4) return found
  for (const line of lines) {
    for (let start = 0; start < line.length; start += 1) {
      let accumulated = ''
      for (let end = start; end < line.length; end += 1) {
        accumulated += norm(line[end].text)
        if (!target.startsWith(accumulated)) break
        if (accumulated.length >= minimum) {
          found.push(rectOf(line.slice(start, end + 1)))
          break
        }
      }
    }
  }
  return found
}

const within = (rect: Rect, left: number, right: number) => rect.x >= left - 8 && rect.x + rect.w <= right + 16

export async function readGeometry(pdf: PDFDocumentProxy, doc: ResumeDocument): Promise<PageGeometry[]> {
  const metrics = pdfMetrics(doc)
  const sidebar = hasSidebar(doc)
  const right = doc.style.structure === 'sidebar-right'
  const mainBounds = sidebar
    ? right
      ? { left: metrics.margin, right: metrics.pageWidth - metrics.sideWidth - metrics.margin }
      : { left: metrics.sideWidth + metrics.margin, right: metrics.pageWidth - metrics.margin }
    : { left: metrics.margin, right: metrics.pageWidth - metrics.margin }
  const sideBounds = right
    ? { left: metrics.pageWidth - metrics.sideWidth + metrics.sidePad, right: metrics.pageWidth - metrics.sidePad }
    : { left: metrics.sidePad, right: metrics.sideWidth - metrics.sidePad }

  const pages: { lines: Piece[][]; width: number; height: number }[] = []
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number)
    const { width, height } = page.getViewport({ scale: 1 })
    const content = await page.getTextContent()
    const pieces: Piece[] = []
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue
      pieces.push({ text: item.str, x: item.transform[4], base: height - item.transform[5], w: item.width, h: item.height || Math.abs(item.transform[3]) })
    }
    pages.push({ lines: toLines(pieces), width, height })
  }

  const queues = new Map<string, { page: number; rect: Rect }[]>()
  for (const section of doc.sections) {
    const key = norm(section.heading)
    if (!key || queues.has(key)) continue
    const list: { page: number; rect: Rect }[] = []
    pages.forEach((page, index) => {
      for (const rect of findRuns(page.lines, key)) list.push({ page: index, rect })
    })
    list.sort((a, b) => a.page - b.page || a.rect.y - b.rect.y)
    queues.set(key, list)
  }

  const perPage: PageGeometry[] = pages.map((page, index) => ({
    index,
    width: page.width,
    height: page.height,
    sections: [],
    header: [],
    headerBottom: page.height / 3,
    sideBottom: page.height / 3,
    mainBounds,
    sideBounds
  }))

  for (const section of doc.sections) {
    const found = queues.get(norm(section.heading))?.shift()
    if (!found) continue
    const group = sidebar ? placementOf(section) : 'main'
    const bounds = group === 'side' ? sideBounds : mainBounds
    perPage[found.page].sections.push({
      id: section.id,
      group,
      heading: found.rect,
      region: { x: bounds.left, y: found.rect.y - 8, w: bounds.right - bounds.left, h: 0 }
    })
  }

  for (const page of perPage) {
    for (const group of ['main', 'side'] as const) {
      const spots = page.sections.filter((spot) => spot.group === group).sort((a, b) => a.heading.y - b.heading.y)
      spots.forEach((spot, position) => {
        const next = spots[position + 1]
        const bottom = next ? next.heading.y - 8 : page.height - metrics.margin
        spot.region.h = Math.max(20, bottom - spot.region.y)
      })
    }
    const first = (group: 'main' | 'side') => page.sections.filter((spot) => spot.group === group).sort((a, b) => a.heading.y - b.heading.y)[0]
    const firstMain = first('main')
    const firstSide = first('side')
    page.headerBottom = firstMain ? firstMain.heading.y - 6 : page.height / 3
    page.sideBottom = firstSide ? firstSide.heading.y - 6 : page.height / 3
  }

  const firstPage = perPage[0]
  if (firstPage) {
    const lines = pages[0].lines
    const arrangement = resolveHeader(doc)
    const elements: HeaderElement[] = sidebar
      ? headerElements(doc, sidebarContactKeys(doc))
      : headerElements(doc, [...arrangement.left, ...arrangement.right, ...arrangement.bottom])
    const used: Rect[] = []
    for (const element of elements) {
      const bounds = sidebar ? sideBounds : mainBounds
      const limit = sidebar ? firstPage.sideBottom : firstPage.headerBottom
      const free = (rect: Rect) => rect.y < limit && within(rect, bounds.left, bounds.right) && !used.some((other) => Math.abs(other.y - rect.y) < 1 && Math.abs(other.x - rect.x) < 1)
      const attempts = [() => findRuns(lines, norm(element.text)), () => findRuns(lines, norm(element.plain)), () => findPrefixRuns(lines, norm(element.text))]
      for (const attempt of attempts) {
        const match = attempt().find(free)
        if (match) {
          used.push(match)
          const pad = element.kind === 'contact' ? 18 : 4
          firstPage.header.push({
            key: element.key,
            rect: { x: Math.max(0, match.x - pad), y: match.y - 3, w: Math.min(firstPage.width, match.w + pad * 2), h: match.h + 6 }
          })
          break
        }
      }
    }
  }

  return perPage
}
