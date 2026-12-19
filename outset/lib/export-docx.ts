import { AlignmentType, BorderStyle, Document, HeadingLevel, Packer, Paragraph, ShadingType, Tab, TabStopType, TextRun } from 'docx'
import { FONT_STACKS, PAGE_TWIPS, SEPARATORS } from './constants'
import { headerElements, resolveHeader } from './header'
import { resolveFormat } from './section-format'
import { tint } from './color'
import type { ResumeDocument } from '@/types/resume'

const TWIPS_PER_INCH = 1440
const TWIPS_PER_PX = 15

const hex = (color: string) => color.replace('#', '').toUpperCase()

export async function buildDocx(doc: ResumeDocument): Promise<Blob> {
  const { basics, layout, typography, style } = doc
  const font = FONT_STACKS[typography.fontFamily].docx
  const page = PAGE_TWIPS[layout.pageSize]
  const margin = Math.round(layout.marginIn * TWIPS_PER_INCH)
  const contentWidth = page.width - margin * 2
  const body = Math.round(typography.bodySize * 2)
  const line = Math.round(layout.lineHeight * 240)
  const alignment = style.headerAlign === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT
  const accent = hex(typography.accentColor)
  const bannerFill = style.banner ? { type: ShadingType.CLEAR, fill: accent, color: 'auto' } : undefined
  const headerColor = style.banner ? 'FFFFFF' : undefined

  const children: Paragraph[] = []

  const arrangement = resolveHeader(doc)
  const ordered = headerElements(doc, [...arrangement.left, ...arrangement.right, ...arrangement.bottom])
  const separator = SEPARATORS[style.separator] ?? SEPARATORS.pipe
  let contacts: string[] = []

  const flushContacts = () => {
    if (!contacts.length) return
    children.push(
      new Paragraph({
        alignment,
        shading: bannerFill,
        children: [new TextRun({ text: contacts.join(separator), size: body, color: headerColor, bold: style.contactWeight === 'bold' })]
      })
    )
    contacts = []
  }

  for (const element of ordered) {
    if (element.kind === 'contact') {
      contacts.push(element.plain)
      continue
    }
    flushContacts()
    if (element.kind === 'name') {
      const shownName = style.nameCase === 'upper' ? basics.name.toUpperCase() : basics.name
      const nameRuns = [new TextRun({ text: shownName, bold: true, size: Math.round(typography.nameSize * 2), color: headerColor })]
      if (style.headlineInline && basics.label) {
        nameRuns.push(new TextRun({ text: `   ${basics.label}`, italics: true, size: body + 6, color: headerColor }))
      }
      children.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment, shading: bannerFill, children: nameRuns }))
    } else {
      children.push(new Paragraph({ alignment, shading: bannerFill, children: [new TextRun({ text: element.text, italics: true, size: body + 2, color: headerColor })] }))
    }
  }
  flushContacts()

  const headingBorder = (() => {
    const edge = { style: BorderStyle.SINGLE, size: 6, color: accent, space: 1 }
    switch (style.headingStyle) {
      case 'rule':
        return { bottom: edge }
      case 'double':
        return { top: edge, bottom: edge }
      case 'overline':
        return { top: { style: BorderStyle.SINGLE, size: 18, color: accent, space: 4 } }
      case 'side':
        return { left: { style: BorderStyle.SINGLE, size: 24, color: accent, space: 6 } }
      default:
        return undefined
    }
  })()

  const alignOf = (value: string) =>
    value === 'center' ? AlignmentType.CENTER : value === 'right' ? AlignmentType.RIGHT : value === 'justify' ? AlignmentType.JUSTIFIED : AlignmentType.LEFT

  for (const section of doc.sections) {
    const fmt = resolveFormat(section, doc)
    const headingText = style.headingCase === 'upper' ? section.heading.toUpperCase() : section.heading
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        alignment: alignOf(fmt.headingAlign),
        spacing: { before: layout.sectionGap * TWIPS_PER_PX, after: 80 },
        border: headingBorder,
        shading: style.headingStyle === 'bar' ? { type: ShadingType.CLEAR, fill: hex(tint(typography.accentColor, 0.88)), color: 'auto' } : undefined,
        children: [
          new TextRun({
            text: headingText,
            bold: style.headingWeight !== 'regular',
            size: Math.round(typography.headingSize * 2),
            color: accent,
            characterSpacing: style.headingTracking === 'wide' ? 40 : undefined
          })
        ]
      })
    )

    if (section.kind === 'summary') {
      children.push(new Paragraph({ alignment: alignOf(fmt.align), children: [new TextRun({ text: section.text, size: body })] }))
      continue
    }

    if (fmt.layout === 'inline' || fmt.layout === 'chips') {
      const runs: TextRun[] = []
      section.items.forEach((item, index) => {
        if (index > 0) runs.push(new TextRun({ text: '   •   ', size: body }))
        runs.push(new TextRun({ text: item.title, bold: true, size: body }))
        if (item.subtitle) runs.push(new TextRun({ text: `: ${item.subtitle}`, size: body }))
      })
      children.push(new Paragraph({ alignment: alignOf(fmt.align), children: runs }))
      continue
    }

    if (fmt.layout === 'list' || fmt.layout === 'grid') {
      for (const item of section.items) {
        const runs = [new TextRun({ text: item.title, bold: true, size: body })]
        if (item.subtitle) runs.push(new TextRun({ text: `: ${item.subtitle}`, size: body }))
        children.push(new Paragraph({ alignment: alignOf(fmt.align), spacing: { before: 40 }, children: runs }))
      }
      continue
    }

    for (const item of section.items) {
      const right = [fmt.showDates ? item.date : '', fmt.showLocation ? item.location : ''].filter(Boolean).join('  |  ')
      const lead = [new TextRun({ text: item.title, bold: true, size: body })]
      if (item.subtitle) lead.push(new TextRun({ text: `, ${item.subtitle}`, italics: true, size: body }))
      const centered = fmt.align === 'center' || fmt.align === 'right'
      if (right && !centered) lead.push(new TextRun({ children: [new Tab(), right], size: body }))

      children.push(
        new Paragraph({
          keepNext: true,
          alignment: alignOf(fmt.align),
          spacing: { before: 60 },
          tabStops: centered ? undefined : [{ type: TabStopType.RIGHT, position: contentWidth }],
          children: lead
        })
      )

      if (right && centered) {
        children.push(new Paragraph({ alignment: alignOf(fmt.align), children: [new TextRun({ text: right, size: body, color: '5B6573' })] }))
      }

      for (const bullet of item.bullets.filter(Boolean)) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { before: layout.bulletGap * TWIPS_PER_PX },
            children: [new TextRun({ text: bullet, size: body })]
          })
        )
      }
    }
  }

  const file = new Document({
    title: doc.meta.title,
    creator: basics.name,
    styles: {
      default: {
        document: {
          run: { font, size: body, color: hex(typography.textColor) },
          paragraph: { spacing: { line, after: 0 }, alignment: AlignmentType.LEFT }
        }
      }
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: page.width, height: page.height },
            margin: { top: margin, right: margin, bottom: margin, left: margin }
          }
        },
        children
      }
    ]
  })

  return Packer.toBlob(file)
}
