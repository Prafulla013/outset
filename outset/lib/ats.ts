import { CONTACT_PATTERNS, STANDARD_HEADINGS } from './constants'
import { contactItems } from './contact'
import { STANDARD_FONTS, loadPdfjs } from './pdfjs'
import type {
  AstLine,
  AstPage,
  AtsAst,
  AtsCheck,
  AtsReport,
  CheckStatus,
  KeywordReport,
  KeywordResult,
  ResumeDocument
} from '@/types/resume'

const COLUMN_GAP_RATIO = 0.12
const COLUMN_MIN_CHARS = 20
const LINE_TOLERANCE = 3
const SEGMENT_MERGE_GAP = 6

export const documentText = (doc: ResumeDocument) =>
  [
    doc.basics.name,
    doc.basics.label,
    ...contactItems(doc.basics).map((item) => item.plain),
    ...doc.sections.flatMap((section) => [
      section.heading,
      section.text,
      ...section.items.flatMap((item) => [item.title, item.subtitle, item.date, item.location, ...item.bullets])
    ])
  ]
    .filter(Boolean)
    .join('\n')

interface RawItem {
  x: number
  y: number
  width: number
  text: string
}

const buildLines = (items: RawItem[], pageWidth: number): AstLine[] => {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x)
  const rows: RawItem[][] = []
  for (const item of sorted) {
    const row = rows[rows.length - 1]
    if (row && Math.abs(row[0].y - item.y) <= LINE_TOLERANCE) row.push(item)
    else rows.push([item])
  }

  return rows.map((row) => {
    const ordered = row.sort((a, b) => a.x - b.x)
    const segments: { x: number; end: number; text: string }[] = []
    for (const item of ordered) {
      const last = segments[segments.length - 1]
      if (last && item.x - last.end < SEGMENT_MERGE_GAP) {
        last.text += item.x - last.end > 1 ? ` ${item.text}` : item.text
        last.end = item.x + item.width
      } else {
        segments.push({ x: item.x, end: item.x + item.width, text: item.text })
      }
    }

    const columnLike = segments.some((segment, index) => {
      const next = segments[index + 1]
      return (
        next !== undefined &&
        next.x - segment.end > pageWidth * COLUMN_GAP_RATIO &&
        segment.text.length >= COLUMN_MIN_CHARS &&
        next.text.length >= COLUMN_MIN_CHARS
      )
    })

    return {
      y: Math.round(ordered[0].y),
      text: segments.map((segment) => segment.text).join(' '),
      segments: segments.map((segment) => ({ x: Math.round(segment.x), text: segment.text })),
      columnLike
    }
  })
}

export async function countPdfPages(blob: Blob): Promise<number> {
  const pdfjs = await loadPdfjs()
  const data = new Uint8Array(await blob.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data, standardFontDataUrl: STANDARD_FONTS }).promise
  const count = pdf.numPages
  await pdf.destroy()
  return count
}

export async function extractAst(blob: Blob): Promise<AtsAst> {
  const pdfjs = await loadPdfjs()
  const data = new Uint8Array(await blob.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data, standardFontDataUrl: STANDARD_FONTS }).promise
  const pages: AstPage[] = []

  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number)
    const viewport = page.getViewport({ scale: 1 })
    const content = await page.getTextContent()
    const items: RawItem[] = []
    for (const entry of content.items) {
      if (!('str' in entry) || !entry.str.trim()) continue
      items.push({ x: entry.transform[4], y: entry.transform[5], width: entry.width, text: entry.str })
    }
    pages.push({ page: number, width: viewport.width, height: viewport.height, lines: buildLines(items, viewport.width) })
  }

  const lines = pages.flatMap((page) => page.lines)
  const columnLines = lines.filter((line) => line.columnLike).length
  return {
    pages,
    plainText: lines.map((line) => line.text).join('\n'),
    columnLineRatio: lines.length ? columnLines / lines.length : 0
  }
}

const luminance = (hex: string) => {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

export const contrastAgainstWhite = (hex: string) => 1.05 / (luminance(hex) + 0.05)

const ICON_PATTERN = /[\u{1F000}-\u{1FFFF}\u{2190}-\u{2BFF}\u{E000}-\u{F8FF}]/u

const check = (id: string, label: string, status: CheckStatus, detail: string): AtsCheck => ({ id, label, status, detail })

export function runDiagnostics(doc: ResumeDocument, ast: AtsAst | null, pageCount: number): AtsReport {
  const checks: AtsCheck[] = []
  const text = ast ? ast.plainText : documentText(doc)

  const oddHeadings = doc.sections.filter((section) => !STANDARD_HEADINGS.has(section.heading.trim().toLowerCase()))
  checks.push(
    oddHeadings.length
      ? check('headings', 'Section headers', 'warn', `Non-standard: ${oddHeadings.map((section) => section.heading || 'untitled').join(', ')}`)
      : check('headings', 'Section headers', 'pass', 'All headers use names ATS platforms recognise')
  )

  const gridSections = doc.sections.filter((section) => section.columns !== '1')
  const astColumns = ast ? ast.columnLineRatio > 0.15 : false
  checks.push(
    astColumns
      ? check('columns', 'Column parsing', 'fail', `${Math.round((ast?.columnLineRatio ?? 0) * 100)}% of parsed lines read as side-by-side columns`)
      : gridSections.length
        ? check('columns', 'Column parsing', 'warn', `${gridSections.length} section(s) use a multi-column grid; some parsers read rows out of order`)
        : check('columns', 'Column parsing', 'pass', 'Single reading order throughout')
  )

  checks.push(
    ICON_PATTERN.test(documentText(doc))
      ? check('icons', 'Icons and symbols', 'warn', 'Emoji or symbol glyphs found; many parsers drop or garble them')
      : check('icons', 'Icons and symbols', 'pass', 'Plain text only')
  )

  const bodyContrast = contrastAgainstWhite(doc.typography.textColor)
  const accentContrast = contrastAgainstWhite(doc.typography.accentColor)
  checks.push(
    bodyContrast < 4.5
      ? check('contrast', 'Contrast', 'fail', `Body text ratio ${bodyContrast.toFixed(1)}:1, minimum 4.5:1`)
      : accentContrast < 3
        ? check('contrast', 'Contrast', 'warn', `Heading accent ratio ${accentContrast.toFixed(1)}:1, minimum 3:1`)
        : check('contrast', 'Contrast', 'pass', `Body ${bodyContrast.toFixed(1)}:1, accent ${accentContrast.toFixed(1)}:1`)
  )

  const missing = [
    !doc.basics.name.trim() && 'name',
    !CONTACT_PATTERNS.email.test(text) && 'email',
    !CONTACT_PATTERNS.phone.test(text) && 'phone number'
  ].filter(Boolean)
  checks.push(
    missing.length
      ? check('contact', 'Contact extraction', 'fail', `Could not extract: ${missing.join(', ')}`)
      : check('contact', 'Contact extraction', 'pass', ast ? 'Name, email and phone found in parsed PDF' : 'Name, email and phone present')
  )

  if (ast) {
    const first = ast.pages[0]?.lines[0]?.text.trim().toLowerCase()
    const expected = doc.basics.name.trim().toLowerCase()
    checks.push(
      first && expected && first.includes(expected)
        ? check('order', 'Reading order', 'pass', 'Name is the first parsed line')
        : check('order', 'Reading order', 'warn', 'Name is not the first line the parser reads')
    )
  }

  const pages = ast ? ast.pages.length : pageCount
  checks.push(
    pages > 2
      ? check('length', 'Length', 'warn', `${pages} pages; most recruiters expect one or two`)
      : check('length', 'Length', 'pass', `${pages} page${pages === 1 ? '' : 's'}`)
  )

  checks.push(
    doc.typography.bodySize < 9
      ? check('size', 'Body size', 'warn', `${doc.typography.bodySize}pt is small for print and parsers that rely on font size`)
      : check('size', 'Body size', 'pass', `${doc.typography.bodySize}pt`)
  )

  const points = checks.reduce((sum, item) => sum + (item.status === 'pass' ? 1 : item.status === 'warn' ? 0.5 : 0), 0)
  return { score: Math.round((points / checks.length) * 100), checks, ast, generatedAt: Date.now() }
}

const STOP_WORDS = new Set(
  'a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just may me more most must my no nor not of off on once only or other our out over own per same she should so some such than that the their them then there these they this those through to too under until up us very was we were what when where which while who whom why will with within would you your able across etc including ideal join looking new plus strong role team teams work working years year experience ability candidate company position responsibilities requirements required preferred skills including related using use used'.split(
    ' '
  )
)

const tokenize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .map((token) => token.replace(/^[./-]+|[./-]+$/g, ''))
    .filter((token) => token.length > 1)

const isTerm = (token: string) => !STOP_WORDS.has(token) && !/^\d+$/.test(token)

export function analyzeKeywords(jobText: string, doc: ResumeDocument): KeywordReport {
  const tokens = tokenize(jobText)
  const counts = new Map<string, number>()
  const bump = (term: string) => counts.set(term, (counts.get(term) ?? 0) + 1)

  tokens.forEach((token, index) => {
    if (isTerm(token)) bump(token)
    const next = tokens[index + 1]
    if (next && isTerm(token) && isTerm(next)) bump(`${token} ${next}`)
  })

  const candidates = [...counts.entries()]
    .filter(([term, count]) => (term.includes(' ') ? count >= 2 : true))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 40)

  const haystack = ` ${tokenize(documentText(doc)).join(' ')} `
  const results: KeywordResult[] = candidates.map(([term, jobCount]) => ({
    term,
    jobCount,
    resumeCount: haystack.split(` ${term} `).length - 1
  }))

  const matched = results.filter((result) => result.resumeCount > 0)
  const missing = results.filter((result) => result.resumeCount === 0)
  return { coverage: results.length ? matched.length / results.length : 0, matched, missing }
}
