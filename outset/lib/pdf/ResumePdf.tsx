import type { ReactNode } from 'react'
import { Document, Page, Path, Svg, Text, View } from '@react-pdf/renderer'
import { BULLET_CHARS, COLUMN_PRESETS, FONT_STACKS, SEPARATORS, entryGap } from '@/lib/constants'
import { tint } from '@/lib/color'
import { headerElements, resolveHeader, sidebarContactKeys, type HeaderElement } from '@/lib/header'
import { iconPaths, type IconName } from '@/lib/icon-data'
import { iconColor, iconStroke } from '@/lib/icon-style'
import { SIDEBAR_RATIO, hasSidebar, longLocation, mutedColor, pageColor, sidebarTheme, splitSections } from '@/lib/layout'
import { justify, resolveFormat, splitList, type ResolvedFormat } from '@/lib/section-format'
import { sectionIconFor } from '@/lib/section-icons'
import type { BulletStyle, HeadingStyle, ResumeDocument, Section, SectionItem } from '@/types/resume'
import { registerFonts } from './fonts'

registerFonts()

const pxToPt = (value: number) => value * 0.75

const chunk = <T,>(list: T[], size: number) => {
  const rows: T[][] = []
  for (let index = 0; index < list.length; index += size) rows.push(list.slice(index, index + size))
  return rows
}

function PdfIcon({ name, size, color, stroke }: { name: IconName; size: number; color: string; stroke: number }) {
  const { paths, filled } = iconPaths(name)
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      {paths.map((d) => (
        <Path key={d} d={d} fill={filled ? color : 'none'} stroke={filled ? 'none' : color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  )
}

type EntryMode = 'stacked' | 'dateLeft' | 'metaRight' | 'lines' | 'side'

export function ResumePdf({ doc }: { doc: ResumeDocument }) {
  const { basics, layout, typography, style } = doc
  const font = FONT_STACKS[typography.fontFamily]
  const margin = layout.marginIn * 72
  const accent = typography.accentColor
  const ink = typography.textColor
  const sidebar = hasSidebar(doc)
  const theme = sidebarTheme(doc)
  const { main, side } = splitSections(doc)
  const pageWidth = layout.pageSize === 'A4' ? 595.28 : 612
  const sideWidth = pageWidth * SIDEBAR_RATIO
  const sidePad = Math.max(16, margin * 0.55)
  const headingKey = typography.headingFont && typography.headingFont !== 'same' ? typography.headingFont : typography.fontFamily
  const hf = FONT_STACKS[headingKey]
  const headingFont = style.headingWeight === 'regular' ? hf.pdf : style.headingWeight === 'semibold' ? hf.pdfSemi ?? hf.pdfBold : hf.pdfBold
  const titleFont = style.titleWeight === 'regular' ? font.pdf : font.pdfBold
  const MUTED = mutedColor(doc)
  const bulletTone = style.bulletColor === 'muted' ? MUTED : style.bulletColor === 'accent' ? typography.accentColor : typography.textColor
  const contactFont = style.contactWeight === 'bold' ? font.pdfBold : font.pdf
  const tone = iconColor(style, typography)
  const stroke = iconStroke(style)
  const banner = style.banner && !sidebar
  const caseTransform = (style.headingCase === 'upper' ? 'uppercase' : 'none') as 'uppercase' | 'none'
  const tracking = style.headingTracking === 'wide' ? typography.headingSize * 0.14 : style.headingCase === 'upper' ? typography.headingSize * 0.03 : 0
  const separator = SEPARATORS[style.separator] ?? SEPARATORS.pipe
  const bg = pageColor(doc)

  const chromeFor = (kind: HeadingStyle, rule: string, barColor: string) => {
    switch (kind) {
      case 'rule':
        return { borderBottomWidth: 0.75, borderBottomColor: rule, paddingBottom: 3 }
      case 'bar':
        return { backgroundColor: barColor, paddingTop: 2, paddingBottom: 2, paddingLeft: 5, paddingRight: 5 }
      case 'side':
        return { borderLeftWidth: 2.25, borderLeftColor: rule, paddingLeft: 6 }
      case 'double':
        return { borderTopWidth: 0.75, borderTopColor: rule, borderBottomWidth: 0.75, borderBottomColor: rule, paddingTop: 2, paddingBottom: 2 }
      case 'overline':
        return { borderTopWidth: 2, borderTopColor: rule, paddingTop: 4 }
      case 'tab':
        return { borderBottomWidth: 0.75, borderBottomColor: tint(rule, 0.72), paddingBottom: 7 }
      default:
        return {}
    }
  }

  const renderHeading = (text: string, icon: IconName, onSide: boolean, align: 'left' | 'center' | 'right' = 'left') => {
    const dark = onSide && theme.dark
    const color = onSide ? theme.heading : accent
    const rule = onSide ? theme.rule : accent
    const kind = dark && style.headingStyle === 'bar' ? 'rule' : style.headingStyle
    const place = align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'
    return (
      <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: place, marginBottom: 7 }, chromeFor(kind, rule, tint(accent, 0.88))]}>
        {style.sectionIcons ? (
          <View style={{ marginRight: 6 }}>
            <PdfIcon name={icon} size={typography.headingSize * 1.25} color={onSide ? theme.icon : tone} stroke={stroke} />
          </View>
        ) : null}
        <Text style={{ fontFamily: headingFont, fontSize: typography.headingSize, color, textTransform: caseTransform, letterSpacing: tracking }}>{text}</Text>
        {kind === 'tab' ? <View style={{ position: 'absolute', left: 0, bottom: -1.5, width: typography.headingSize * 3.2, height: 3, backgroundColor: rule }} /> : null}
      </View>
    )
  }

  const renderBullets = (item: SectionItem, textColor: string, bullet: BulletStyle, scale = 1, markColor?: string) =>
    item.bullets.filter(Boolean).map((text, index) => (
      <View key={index} wrap={false} style={{ flexDirection: 'row', flexShrink: 0, marginTop: pxToPt(layout.bulletGap + (index === 0 ? 3 : 0)) }}>
        {BULLET_CHARS[bullet] ? <Text style={{ width: 12, color: markColor ?? textColor }}>{BULLET_CHARS[bullet]}</Text> : null}
        <Text style={{ flex: 1, color: textColor, fontSize: typography.bodySize * scale, textAlign: 'left' }}>{text}</Text>
      </View>
    ))

  const renderEntry = (item: SectionItem, mode: EntryMode, fmt: ResolvedFormat) => {
    const dates = fmt.showDates ? item.date : ''
    const place = fmt.showLocation ? item.location : ''
    const align = fmt.align

    if (mode === 'side') {
      const meta = [dates, place].filter(Boolean).join('  |  ')
      if (!item.bullets.filter(Boolean).length) {
        return (
          <Text key={item.id} style={{ color: theme.text, textAlign: align }}>
            <Text style={{ fontFamily: font.pdfBold }}>{item.title}</Text>
            {item.subtitle ? <Text style={{ fontFamily: font.pdfItalic }}>{`\n${item.subtitle}`}</Text> : null}
            {meta ? <Text style={{ color: theme.muted, fontSize: typography.bodySize * 0.92 }}>{`\n${meta}`}</Text> : null}
          </Text>
        )
      }
      return (
        <View key={item.id} style={{ flexShrink: 0 }}>
          <Text style={{ fontFamily: font.pdfBold, color: theme.text, textAlign: align }}>{item.title}</Text>
          {item.subtitle ? <Text style={{ fontFamily: font.pdfItalic, color: theme.text, textAlign: align }}>{item.subtitle}</Text> : null}
          {meta ? <Text style={{ color: theme.muted, fontSize: typography.bodySize * 0.92, textAlign: align }}>{meta}</Text> : null}
          {renderBullets(item, theme.text, fmt.bullet, 0.95)}
        </View>
      )
    }

    if (mode === 'dateLeft') {
      return (
        <View key={item.id} style={{ flexDirection: 'row' }}>
          <View style={{ width: '23%', paddingRight: 10 }}>
            <Text style={{ color: MUTED, fontSize: typography.bodySize * 0.95 }}>{dates}</Text>
            {place && !longLocation(place) ? <Text style={{ color: MUTED, fontSize: typography.bodySize * 0.95 }}>{place}</Text> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text minPresenceAhead={32} style={{ textAlign: align }}>
              <Text style={{ fontFamily: titleFont }}>{item.title}</Text>
              {item.subtitle ? <Text style={{ fontFamily: font.pdfItalic }}>{`, ${item.subtitle}`}</Text> : null}
              {place && longLocation(place) ? <Text style={{ color: MUTED }}>{`  |  ${place}`}</Text> : null}
            </Text>
            {renderBullets(item, ink, fmt.bullet, 1, bulletTone)}
          </View>
        </View>
      )
    }

    if (mode === 'metaRight') {
      const meta = [[item.subtitle, place].filter(Boolean).join(', '), dates].filter(Boolean).join(' | ')
      return (
        <View key={item.id} style={{ flexShrink: 0 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexShrink: 0 }} minPresenceAhead={32}>
            <Text style={{ fontFamily: titleFont, flexShrink: 1, paddingRight: 12 }}>{item.title}</Text>
            {meta ? <Text style={{ color: MUTED, textAlign: 'right', maxWidth: '68%', marginRight: pxToPt(14) }}>{meta}</Text> : null}
          </View>
          {renderBullets(item, ink, fmt.bullet, 1, bulletTone)}
        </View>
      )
    }

    if (mode === 'lines') {
      return (
        <View key={item.id} style={{ flexShrink: 0 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexShrink: 0 }} minPresenceAhead={32}>
            <Text style={{ fontFamily: titleFont, flexShrink: 1, paddingRight: 12 }}>{item.title}</Text>
            {dates ? <Text style={{ color: MUTED, marginRight: pxToPt(8) }}>{dates}</Text> : null}
          </View>
          {item.subtitle ? <Text style={{ color: MUTED }}>{item.subtitle}</Text> : null}
          {place ? <Text style={{ color: MUTED }}>{place}</Text> : null}
          {renderBullets(item, fmt.bullet === 'none' ? MUTED : ink, fmt.bullet, 1, bulletTone)}
        </View>
      )
    }

    const right = [dates, place].filter(Boolean).join('  |  ')

    if (align === 'center' || align === 'right') {
      return (
        <View key={item.id} style={{ flexShrink: 0 }}>
          <Text minPresenceAhead={32} style={{ textAlign: align }}>
            <Text style={{ fontFamily: titleFont }}>{item.title}</Text>
            {item.subtitle ? <Text style={{ fontFamily: font.pdfItalic }}>{`, ${item.subtitle}`}</Text> : null}
          </Text>
          {right ? <Text style={{ textAlign: align, color: MUTED, fontSize: typography.bodySize * 0.95 }}>{right}</Text> : null}
          {renderBullets(item, ink, fmt.bullet, 1, bulletTone)}
        </View>
      )
    }

    return (
      <View key={item.id} style={{ flexShrink: 0 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexShrink: 0 }} minPresenceAhead={32}>
          <Text style={{ flex: 1, textAlign: align === 'justify' ? 'justify' : 'left' }}>
            <Text style={{ fontFamily: titleFont }}>{item.title}</Text>
            {item.subtitle ? <Text style={{ fontFamily: font.pdfItalic }}>{`, ${item.subtitle}`}</Text> : null}
          </Text>
          {right ? <Text style={{ marginLeft: 8, flexShrink: 0 }}>{right}</Text> : null}
        </View>
        {renderBullets(item, ink, fmt.bullet, 1, bulletTone)}
      </View>
    )
  }

  const renderRow = (row: SectionItem[], rowIndex: number, weights: number[], mode: EntryMode, gap: number, fmt: ResolvedFormat) => (
    <View key={rowIndex} style={{ flexDirection: 'row', flexShrink: 0, marginTop: rowIndex ? pxToPt(gap) : 0 }}>
      {weights.map((weight, column) => (
        <View key={column} style={{ flexGrow: weight, flexBasis: 0, paddingRight: column < weights.length - 1 ? 20 : 0 }}>
          {row[column] ? renderEntry(row[column], mode, fmt) : null}
        </View>
      ))}
    </View>
  )

  const renderChips = (section: Section, fmt: ResolvedFormat, onSide: boolean) => {
    const dark = onSide && theme.dark
    const textColor = onSide ? theme.text : ink
    const chipStyle = {
      borderWidth: 0.6,
      borderColor: dark ? tint(accent, 0.45) : tint(accent, 0.6),
      backgroundColor: dark ? tint(accent, 0.18) : tint(accent, 0.93),
      borderRadius: 9,
      paddingTop: 1,
      paddingBottom: 1.5,
      paddingLeft: 6,
      paddingRight: 6,
      marginRight: 4,
      marginBottom: 4
    }
    const rows: { label: string; chips: string[] }[] = []
    for (const item of section.items) {
      const parts = splitList(item.subtitle)
      if (parts.length > 1) rows.push({ label: item.title, chips: parts })
      else {
        const text = item.subtitle ? `${item.title} · ${item.subtitle}` : item.title
        const last = rows[rows.length - 1]
        if (last && !last.label) last.chips.push(text)
        else rows.push({ label: '', chips: [text] })
      }
    }
    return rows.map((row, index) => (
      <View key={index} wrap={false} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: justify(fmt.align), marginTop: index ? pxToPt(6 * fmt.gapScale) : 0 }}>
        {row.label ? <Text style={{ fontFamily: titleFont, color: textColor, marginRight: 5, marginBottom: 4 }}>{row.label}</Text> : null}
        {row.chips.map((text) => (
          <View key={text} style={chipStyle}>
            <Text style={{ fontSize: typography.bodySize * 0.92, color: textColor, lineHeight: 1.25 }}>{text}</Text>
          </View>
        ))}
      </View>
    ))
  }

  const renderSection = (section: Section, onSide: boolean) => {
    const fmt = resolveFormat(section, doc)
    const mode: EntryMode = onSide ? 'side' : fmt.entryLayout
    const baseGap = onSide ? 10 : entryGap(layout.sectionGap)
    const gap = Math.round(baseGap * fmt.gapScale)
    const textColor = onSide ? theme.text : ink

    let first: React.ReactNode = null
    let rest: React.ReactNode = null

    if (section.kind === 'summary') {
      first = <Text style={{ textAlign: fmt.align, color: textColor }}>{section.text}</Text>
    } else if (fmt.layout === 'chips') {
      first = renderChips(section, fmt, onSide)
    } else if (fmt.layout === 'inline') {
      first = (
        <Text style={{ textAlign: fmt.align, color: textColor }}>
          {section.items.map((item, index) => (
            <Text key={item.id}>
              {index > 0 ? '   •   ' : ''}
              <Text style={{ fontFamily: titleFont }}>{item.title}</Text>
              {item.subtitle ? `: ${item.subtitle}` : ''}
            </Text>
          ))}
        </Text>
      )
    } else if (fmt.layout === 'entries' || onSide) {
      const weights = onSide || mode === 'dateLeft' ? [1] : COLUMN_PRESETS[section.columns].weights
      const rows = chunk(section.items, weights.length)
      first = rows[0] ? renderRow(rows[0], 0, weights, mode, gap, fmt) : null
      rest = rows.slice(1).map((row, index) => renderRow(row, index + 1, weights, mode, gap, fmt))
    } else {
      const weights = fmt.layout === 'grid' ? COLUMN_PRESETS[section.columns].weights : [1]
      const rows = chunk(section.items, weights.length)
      const lineGap = Math.round((mode === 'dateLeft' ? 6 : 8) * fmt.gapScale)
      const renderLine = (row: SectionItem[], rowIndex: number) => (
        <View key={rowIndex} style={{ flexDirection: 'row', flexShrink: 0, marginTop: rowIndex ? pxToPt(lineGap) : 0 }}>
          {weights.map((weight, column) => (
            <View key={column} style={{ flexGrow: weight, flexBasis: 0, paddingRight: column < weights.length - 1 ? 20 : 0 }}>
              {row[column] ? (
                <Text style={{ textAlign: fmt.align }}>
                  <Text style={{ fontFamily: titleFont }}>{row[column].title}</Text>
                  {row[column].subtitle ? `: ${row[column].subtitle}` : ''}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      )
      first = rows[0] ? renderLine(rows[0], 0) : null
      rest = rows.slice(1).map((row, index) => renderLine(row, index + 1))
    }

    return (
      <View key={section.id} style={{ flexShrink: 0, marginTop: pxToPt(onSide ? Math.round(layout.sectionGap * 0.9) : layout.sectionGap) }}>
        <View wrap={false} style={{ flexShrink: 0 }}>
          {renderHeading(section.heading, sectionIconFor(section), onSide, fmt.headingAlign)}
          {first}
        </View>
        {rest}
      </View>
    )
  }

  const renderContact = (list: HeaderElement[], direction: 'row' | 'column', alignment: 'flex-start' | 'center' | 'flex-end', iconTint: string, textColor: string, ledger = false) => {
    if (!list.length) return null
    const textAlign = alignment === 'flex-end' ? 'right' : alignment === 'center' ? 'center' : 'left'
    if (ledger && direction === 'column') {
      const circle = typography.bodySize * 2.3
      return (
        <View style={{ width: '100%' }}>
          {list.map((entry, index) => (
            <View
              key={entry.key}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingTop: 5,
                paddingBottom: 5,
                borderTopWidth: index ? 0.6 : 0,
                borderTopColor: tint(ink, 0.82)
              }}
            >
              <Text style={{ textAlign: 'right', color: textColor, fontFamily: contactFont, flexShrink: 1, marginRight: style.contactIcons ? 8 : 0 }}>{entry.text}</Text>
              {style.contactIcons && entry.icon ? (
                <View style={{ width: circle, height: circle, borderRadius: circle / 2, borderWidth: 1, borderColor: iconTint, alignItems: 'center', justifyContent: 'center' }}>
                  <PdfIcon name={entry.icon} size={typography.bodySize * 1.15} color={iconTint} stroke={stroke} />
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )
    }
    if (!style.contactIcons) {
      if (direction === 'row') {
        return (
          <View style={{ marginTop: 5, flexDirection: 'row', flexWrap: 'wrap', justifyContent: alignment }}>
            {list.map((entry, index) => (
              <View key={entry.key} style={{ flexDirection: 'row' }}>
                {index > 0 ? <Text style={{ color: textColor, fontFamily: contactFont }}>{separator.replace(/ /g, '\u00A0')}</Text> : null}
                <Text style={{ color: textColor, fontFamily: contactFont }}>{entry.plain}</Text>
              </View>
            ))}
          </View>
        )
      }
      return (
        <View style={{ alignItems: alignment }}>
          {list.map((entry) => (
            <Text key={entry.key} style={{ textAlign, color: textColor, fontFamily: contactFont, marginTop: 2 }}>
              {entry.plain}
            </Text>
          ))}
        </View>
      )
    }
    return (
      <View style={direction === 'row' ? { marginTop: 7, flexDirection: 'row', flexWrap: 'wrap', justifyContent: alignment } : { alignItems: alignment }}>
        {list.map((entry) => (
          <View key={entry.key} style={{ flexDirection: 'row', alignItems: 'center', marginRight: direction === 'row' ? 16 : 0, marginBottom: direction === 'row' ? 2 : 5 }}>
            {entry.icon ? <PdfIcon name={entry.icon} size={typography.bodySize * 1.2} color={iconTint} stroke={stroke} /> : null}
            <Text style={{ marginLeft: 4, fontFamily: contactFont, color: textColor, flexShrink: 1 }}>{entry.text}</Text>
          </View>
        ))}
      </View>
    )
  }

  const split = style.nameStyle === 'split'
  const nameFont = hf.pdfBold
  const lightFont = hf.pdfLight ?? hf.pdf

  const renderName = (align: 'left' | 'center' | 'right', color: string) => {
    const shown = style.nameCase === 'upper' ? basics.name.toUpperCase() : basics.name
    const parts = shown.trim().split(/\s+/)
    const first = parts[0] ?? ''
    const rest = parts.slice(1).join(' ')
    return (
      <Text style={{ fontFamily: nameFont, fontSize: typography.nameSize, lineHeight: 1.15, textAlign: align, color }}>
        {split ? (
          <>
            {first}
            {rest ? <Text style={{ fontFamily: lightFont }}>{` ${rest}`}</Text> : null}
          </>
        ) : (
          shown
        )}
        {style.headlineInline && basics.label ? <Text style={{ fontFamily: font.pdfItalic, fontSize: typography.bodySize + 3 }}>{`   ${basics.label}`}</Text> : null}
      </Text>
    )
  }

  const renderLabel = (align: 'left' | 'center' | 'right', color: string) => (
    <Text style={{ fontFamily: split ? font.pdf : font.pdfItalic, fontSize: split ? typography.bodySize + 2.5 : typography.bodySize, textAlign: align, color }}>{basics.label}</Text>
  )

  const renderZone = (elements: HeaderElement[], align: 'left' | 'center' | 'right', ledgerZone: boolean, color: string, iconTint: string) => {
    const nodes: ReactNode[] = []
    let group: HeaderElement[] = []
    const alignment = align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start'
    const flush = () => {
      if (!group.length) return
      nodes.push(
        <View key={`contacts-${group[0].key}`} style={{ marginTop: nodes.length ? 6 : 0 }}>
          {renderContact(group, 'column', alignment, iconTint, color, ledgerZone)}
        </View>
      )
      group = []
    }
    for (const element of elements) {
      if (element.kind === 'contact') {
        group.push(element)
        continue
      }
      flush()
      nodes.push(
        <View key={element.key} style={{ marginTop: nodes.length ? 3 : 0 }}>
          {element.kind === 'name' ? renderName(align, color) : renderLabel(align, color)}
        </View>
      )
    }
    flush()
    return nodes
  }

  const renderMasthead = (withContact: boolean) => {
    const nameColor = banner && withContact ? '#FFFFFF' : ink
    const iconTint = banner && withContact ? '#FFFFFF' : tone
    const arrangement = resolveHeader(doc)

    if (!withContact) {
      const keys = [...arrangement.left, ...arrangement.right, ...arrangement.bottom].filter((key) => key === 'name' || key === 'label')
      return <View>{renderZone(headerElements(doc, keys), 'left', false, nameColor, iconTint)}</View>
    }

    const left = headerElements(doc, arrangement.left)
    const right = headerElements(doc, arrangement.right)
    const bottom = headerElements(doc, arrangement.bottom)
    const twoColumns = right.length > 0
    const ledger = style.contactStyle === 'ledger'
    const centered = style.headerAlign === 'center'
    const leftAlign = twoColumns ? 'left' : centered ? 'center' : 'left'

    return (
      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: twoColumns && ledger ? 'center' : 'flex-start' }}>
          <View style={{ flex: 1, paddingRight: twoColumns ? 16 : 0 }}>{renderZone(left, leftAlign, false, nameColor, iconTint)}</View>
          {twoColumns ? <View style={ledger ? { width: '40%' } : { maxWidth: '46%' }}>{renderZone(right, 'right', ledger, nameColor, iconTint)}</View> : null}
        </View>
        {bottom.length ? renderContact(bottom, 'row', centered ? 'center' : 'flex-start', iconTint, nameColor) : null}
      </View>
    )
  }

  const pageBase = {
    fontFamily: font.pdf,
    fontSize: typography.bodySize,
    lineHeight: layout.lineHeight,
    color: ink,
    backgroundColor: bg
  }

  const size = layout.pageSize === 'A4' ? 'A4' : 'LETTER'

  const decoration =
    style.pageBackground === 'band' ? (
      <View fixed style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 9, backgroundColor: accent }} />
    ) : style.pageBackground === 'edge' ? (
      <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 7.5, backgroundColor: accent }} />
    ) : null

  if (!sidebar) {
    const header = banner
      ? {
          backgroundColor: accent,
          marginTop: -margin,
          marginLeft: -margin,
          marginRight: -margin,
          paddingTop: margin * 0.75,
          paddingLeft: margin,
          paddingRight: margin,
          paddingBottom: 14
        }
      : {}
    return (
      <Document title={doc.meta.title} author={basics.name}>
        <Page size={size} style={{ ...pageBase, padding: margin }}>
          {decoration}
          <View style={header}>{renderMasthead(true)}</View>
          {main.map((section) => renderSection(section, false))}
        </Page>
      </Document>
    )
  }

  const right = style.structure === 'sidebar-right'
  const edge = right ? { right: 0 } : { left: 0 }
  const divider = right ? { right: sideWidth } : { left: sideWidth }

  const sideColumn = (
    <View key="side" style={{ width: sideWidth, flexShrink: 0, paddingLeft: sidePad, paddingRight: sidePad }}>
      {renderHeading('Contact', 'mail', true)}
      {renderContact(headerElements(doc, sidebarContactKeys(doc)), 'column', 'flex-start', theme.icon, theme.text)}
      {side.map((section) => renderSection(section, true))}
    </View>
  )

  const mainColumn = (
    <View key="main" style={{ flexGrow: 1, flexBasis: 0, paddingLeft: margin, paddingRight: margin }}>
      {renderMasthead(false)}
      {main.map((section) => renderSection(section, false))}
    </View>
  )

  return (
    <Document title={doc.meta.title} author={basics.name}>
      <Page size={size} style={{ ...pageBase, paddingTop: margin, paddingBottom: margin, flexDirection: 'row', alignItems: 'flex-start' }}>
        {decoration}
        <View fixed style={{ position: 'absolute', top: 0, bottom: 0, width: sideWidth, backgroundColor: theme.background, ...edge }} />
        {style.sidebarTone === 'none' ? <View fixed style={{ position: 'absolute', top: 0, bottom: 0, width: 0.75, backgroundColor: theme.rule, ...divider }} /> : null}
        {right ? [mainColumn, sideColumn] : [sideColumn, mainColumn]}
      </Page>
    </Document>
  )
}
