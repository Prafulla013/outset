import type { CSSProperties, ReactNode, Ref } from 'react'
import { BULLET_CHARS, FONT_STACKS, PAGE_PX, SEPARATORS, columnTemplate, entryGap } from '@/lib/constants'
import { tint } from '@/lib/color'
import { headerElements, resolveHeader, sidebarContactKeys, type HeaderElement } from '@/lib/header'
import type { IconName } from '@/lib/icon-data'
import { iconColor, iconStroke } from '@/lib/icon-style'
import { SIDEBAR_RATIO, hasSidebar, longLocation, mutedColor, pageColor, sidebarTheme, splitSections, type SidebarTheme } from '@/lib/layout'
import { justify, resolveFormat, splitList, type ResolvedFormat } from '@/lib/section-format'
import { sectionIconFor } from '@/lib/section-icons'
import type { BulletStyle, ResumeDocument, Section, SectionItem } from '@/types/resume'
import { ResumeIcon } from './ResumeIcon'

const headingFamily = (doc: ResumeDocument) => {
  const key = doc.typography.headingFont && doc.typography.headingFont !== 'same' ? doc.typography.headingFont : doc.typography.fontFamily
  return FONT_STACKS[key].css
}

const HEADING_WEIGHT = { regular: 400, semibold: 600, bold: 700 } as const

interface ResumePreviewProps {
  doc: ResumeDocument
  id?: string
  ref?: Ref<HTMLDivElement>
}

function Bullets({ item, bullet, gap, size, color }: { item: SectionItem; bullet: BulletStyle; gap: number; size?: string; color?: string }) {
  const bullets = item.bullets.filter(Boolean)
  if (!bullets.length) return null
  const mark = BULLET_CHARS[bullet] ?? '•'
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: '4px 0 0', fontSize: size, textAlign: 'left' }}>
      {bullets.map((text, index) => (
        <li key={index} style={{ marginTop: gap, display: 'flex', color }}>
          {mark && <span style={{ width: '1.3em', flexShrink: 0, paddingLeft: '0.2em' }}>{mark}</span>}
          <span style={{ minWidth: 0 }}>{text}</span>
        </li>
      ))}
    </ul>
  )
}

type EntryMode = 'stacked' | 'dateLeft' | 'metaRight' | 'lines' | 'side'

interface EntryProps {
  item: SectionItem
  doc: ResumeDocument
  mode: EntryMode
  fmt: ResolvedFormat
  theme: SidebarTheme
}

function Entry({ item, doc, mode, fmt, theme }: EntryProps) {
  const dates = fmt.showDates ? item.date : ''
  const place = fmt.showLocation ? item.location : ''
  const gap = doc.layout.bulletGap
  const muted = mutedColor(doc)
  const titleWeight = doc.style.titleWeight === 'regular' ? 400 : 700
  const bulletTone = doc.style.bulletColor === 'muted' ? muted : doc.style.bulletColor === 'accent' ? doc.typography.accentColor : undefined

  if (mode === 'side') {
    const meta = [dates, place].filter(Boolean).join(' | ')
    return (
      <article style={{ minWidth: 0, overflowWrap: 'anywhere', textAlign: fmt.align }}>
        <div style={{ fontWeight: 700 }}>{item.title}</div>
        {item.subtitle && <div style={{ fontStyle: 'italic' }}>{item.subtitle}</div>}
        {meta && <div style={{ color: theme.muted, fontSize: '0.92em' }}>{meta}</div>}
        <Bullets item={item} bullet={fmt.bullet} gap={gap} size="0.95em" color={bulletTone} />
      </article>
    )
  }

  if (mode === 'dateLeft') {
    return (
      <article style={{ display: 'grid', gridTemplateColumns: '23% 1fr', columnGap: 18, minWidth: 0 }}>
        <div style={{ color: muted, fontSize: '0.95em' }}>
          <div>{dates}</div>
          {place && !longLocation(place) && <div>{place}</div>}
        </div>
        <div style={{ minWidth: 0, textAlign: fmt.align }}>
          <div>
            <span style={{ fontWeight: titleWeight }}>{item.title}</span>
            {item.subtitle && <em>{`, ${item.subtitle}`}</em>}
            {place && longLocation(place) && <span style={{ color: muted }}>{`  |  ${place}`}</span>}
          </div>
          <Bullets item={item} bullet={fmt.bullet} gap={gap} color={bulletTone} />
        </div>
      </article>
    )
  }

  if (mode === 'metaRight') {
    const meta = [[item.subtitle, place].filter(Boolean).join(', '), dates].filter(Boolean).join(' | ')
    return (
      <article style={{ minWidth: 0, textAlign: fmt.align === 'justify' ? 'justify' : 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontWeight: titleWeight, minWidth: 0 }}>{item.title}</span>
          {meta && <span style={{ color: muted, textAlign: 'right', paddingRight: '3%' }}>{meta}</span>}
        </div>
        <Bullets item={item} bullet={fmt.bullet} gap={gap} color={bulletTone} />
      </article>
    )
  }

  if (mode === 'lines') {
    return (
      <article style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18 }}>
          <span style={{ fontWeight: titleWeight, minWidth: 0 }}>{item.title}</span>
          {dates && <span style={{ color: muted, flexShrink: 0, paddingRight: '1.5%' }}>{dates}</span>}
        </div>
        {item.subtitle && <div style={{ color: muted }}>{item.subtitle}</div>}
        {place && <div style={{ color: muted }}>{place}</div>}
        <Bullets item={item} bullet={fmt.bullet} gap={gap} color={fmt.bullet === 'none' ? muted : bulletTone} />
      </article>
    )
  }

  const right = [dates, place].filter(Boolean).join(' | ')

  if (fmt.align === 'center' || fmt.align === 'right') {
    return (
      <article style={{ minWidth: 0, textAlign: fmt.align }}>
        <div>
          <span style={{ fontWeight: titleWeight }}>{item.title}</span>
          {item.subtitle && <em>{`, ${item.subtitle}`}</em>}
        </div>
        {right && <div style={{ color: muted, fontSize: '0.95em' }}>{right}</div>}
        <Bullets item={item} bullet={fmt.bullet} gap={gap} color={bulletTone} />
      </article>
    )
  }

  return (
    <article style={{ minWidth: 0, textAlign: fmt.align === 'justify' ? 'justify' : 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <span>
          <span style={{ fontWeight: titleWeight }}>{item.title}</span>
          {item.subtitle && <em>{`, ${item.subtitle}`}</em>}
        </span>
        {right && <span style={{ flexShrink: 0 }}>{right}</span>}
      </div>
      <Bullets item={item} bullet={fmt.bullet} gap={gap} color={bulletTone} />
    </article>
  )
}

function Chips({ section, doc, fmt, theme }: { section: Section; doc: ResumeDocument; fmt: ResolvedFormat; theme?: SidebarTheme }) {
  const accent = doc.typography.accentColor
  const dark = Boolean(theme?.dark)
  const chip: CSSProperties = {
    border: `1px solid ${dark ? tint(accent, 0.45) : tint(accent, 0.6)}`,
    background: dark ? tint(accent, 0.18) : tint(accent, 0.93),
    borderRadius: 999,
    padding: '1px 9px',
    fontSize: '0.92em',
    lineHeight: 1.5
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

  return (
    <div style={{ display: 'grid', rowGap: Math.round(8 * fmt.gapScale) }}>
      {rows.map((row, index) => (
        <div key={index} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, justifyContent: justify(fmt.align) }}>
          {row.label && <span style={{ marginRight: 4, fontWeight: doc.style.titleWeight === 'regular' ? 400 : 700 }}>{row.label}</span>}
          {row.chips.map((text) => (
            <span key={text} style={chip}>
              {text}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

function headingChrome(doc: ResumeDocument, rule: string, dark: boolean): CSSProperties {
  const kind = dark && doc.style.headingStyle === 'bar' ? 'rule' : doc.style.headingStyle
  switch (kind) {
    case 'rule':
      return { borderBottom: `1px solid ${rule}`, paddingBottom: 3 }
    case 'bar':
      return { background: tint(doc.typography.accentColor, 0.88), padding: '2px 6px' }
    case 'side':
      return { borderLeft: `3px solid ${rule}`, paddingLeft: 8 }
    case 'double':
      return { borderTop: `1px solid ${rule}`, borderBottom: `1px solid ${rule}`, padding: '3px 0' }
    case 'overline':
      return { borderTop: `2.5px solid ${rule}`, paddingTop: 6 }
    case 'tab':
      return { borderBottom: `1px solid ${tint(rule, 0.72)}`, paddingBottom: 9, position: 'relative' }
    default:
      return {}
  }
}

interface HeadingProps {
  doc: ResumeDocument
  text: string
  icon: IconName
  theme?: SidebarTheme
  align?: 'left' | 'center' | 'right'
}

function Heading({ doc, text, icon, theme, align = 'left' }: HeadingProps) {
  const { typography, style } = doc
  const color = theme ? theme.heading : typography.accentColor
  const rule = theme ? theme.rule : typography.accentColor
  const spacing = style.headingTracking === 'wide' ? '0.16em' : style.headingCase === 'upper' ? '0.04em' : 0

  return (
    <h2
      style={{
        margin: '0 0 9px',
        fontSize: `${typography.headingSize}pt`,
        fontFamily: headingFamily(doc),
        fontWeight: HEADING_WEIGHT[style.headingWeight] ?? 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
        gap: 8,
        color,
        textTransform: style.headingCase === 'upper' ? 'uppercase' : 'none',
        letterSpacing: spacing,
        ...headingChrome(doc, rule, Boolean(theme?.dark))
      }}
    >
      {style.sectionIcons && (
        <ResumeIcon name={icon} size={Math.round(typography.headingSize * 1.4)} color={theme ? theme.icon : iconColor(style, typography)} stroke={iconStroke(style)} />
      )}
      <span>{text}</span>
      {style.headingStyle === 'tab' && (
        <span aria-hidden style={{ position: 'absolute', left: 0, bottom: -2, width: Math.round(typography.headingSize * 4.2), height: 4, background: rule }} />
      )}
    </h2>
  )
}

function SectionBlock({ section, doc, theme }: { section: Section; doc: ResumeDocument; theme?: SidebarTheme }) {
  const { layout } = doc
  const onSide = Boolean(theme)
  const fmt = resolveFormat(section, doc)
  const mode: EntryMode = onSide ? 'side' : fmt.entryLayout
  const baseGap = onSide ? 10 : entryGap(layout.sectionGap)
  const gap = Math.round(baseGap * fmt.gapScale)
  const entryTheme = theme ?? sidebarTheme(doc)

  let body
  if (section.kind === 'summary') {
    body = <p style={{ margin: 0, whiteSpace: 'pre-wrap', textAlign: fmt.align }}>{section.text}</p>
  } else if (fmt.layout === 'chips') {
    body = <Chips section={section} doc={doc} fmt={fmt} theme={theme} />
  } else if (fmt.layout === 'inline') {
    body = (
      <p style={{ margin: 0, textAlign: fmt.align }}>
        {section.items.map((item, index) => (
          <span key={item.id}>
            {index > 0 && <span style={{ margin: '0 9px', opacity: 0.45 }}>•</span>}
            <span style={{ fontWeight: doc.style.titleWeight === 'regular' ? 400 : 700 }}>{item.title}</span>
            {item.subtitle && `: ${item.subtitle}`}
          </span>
        ))}
      </p>
    )
  } else if (fmt.layout === 'entries' || onSide) {
    const single = onSide || mode === 'dateLeft'
    body = (
      <div style={{ display: 'grid', gridTemplateColumns: single ? '1fr' : columnTemplate(section.columns), columnGap: 26, rowGap: gap }}>
        {section.items.map((item) => (
          <Entry key={item.id} item={item} doc={doc} mode={mode} fmt={fmt} theme={entryTheme} />
        ))}
      </div>
    )
  } else {
    body = (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: fmt.layout === 'grid' ? columnTemplate(section.columns) : '1fr',
          columnGap: 26,
          rowGap: Math.round((mode === 'dateLeft' ? 6 : 8) * fmt.gapScale),
          textAlign: fmt.align
        }}
      >
        {section.items.map((item) => (
          <div key={item.id} style={{ minWidth: 0 }}>
            <span style={{ fontWeight: doc.style.titleWeight === 'regular' ? 400 : 700 }}>{item.title}</span>
            {item.subtitle && `: ${item.subtitle}`}
          </div>
        ))}
      </div>
    )
  }

  return (
    <section style={{ marginTop: onSide ? Math.round(layout.sectionGap * 0.9) : layout.sectionGap }}>
      <Heading doc={doc} text={section.heading} icon={sectionIconFor(section)} theme={theme} align={fmt.headingAlign} />
      {body}
    </section>
  )
}

interface ContactListProps {
  doc: ResumeDocument
  items: HeaderElement[]
  direction: 'row' | 'column'
  align?: 'flex-start' | 'center' | 'flex-end'
  iconTint: string
  color?: string
  ledger?: boolean
}

function ContactList({ doc, items, direction, align = 'flex-start', iconTint, color, ledger = false }: ContactListProps) {
  const { style, typography } = doc
  if (!items.length) return null
  const weight = style.contactWeight === 'bold' ? 700 : 400
  const separator = SEPARATORS[style.separator] ?? SEPARATORS.pipe
  const textAlign = align === 'flex-end' ? 'right' : align === 'center' ? 'center' : 'left'

  if (ledger && direction === 'column') {
    const iconPx = Math.round(typography.bodySize * 1.35)
    const circle = Math.round(typography.bodySize * 2.5)
    return (
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', width: '100%', fontWeight: weight, color }}>
        {items.map((item, index) => (
          <li
            key={item.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 12,
              padding: '7px 0',
              textAlign: 'right',
              overflowWrap: 'anywhere',
              borderTop: index ? `1px solid ${tint(typography.textColor, 0.82)}` : 'none'
            }}
          >
            <span>{item.text}</span>
            {style.contactIcons && item.icon && (
              <span style={{ width: circle, height: circle, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', border: `1.5px solid ${iconTint}` }}>
                <ResumeIcon name={item.icon} size={iconPx} color={iconTint} stroke={iconStroke(style)} />
              </span>
            )}
          </li>
        ))}
      </ul>
    )
  }

  if (!style.contactIcons) {
    if (direction === 'row') {
      return <p style={{ margin: '7px 0 0', whiteSpace: 'pre-wrap', fontWeight: weight, textAlign, color }}>{items.map((item) => item.plain).join(separator)}</p>
    }
    return (
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontWeight: weight, textAlign, color, overflowWrap: 'anywhere' }}>
        {items.map((item) => (
          <li key={item.key} style={{ marginTop: 3 }}>
            {item.plain}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul
      style={{
        margin: direction === 'row' ? '9px 0 0' : 0,
        padding: 0,
        listStyle: 'none',
        display: 'flex',
        flexDirection: direction,
        flexWrap: 'wrap',
        gap: direction === 'row' ? '5px 20px' : '7px',
        justifyContent: direction === 'row' ? align : 'flex-start',
        alignItems: direction === 'column' ? align : 'center',
        fontWeight: weight,
        color
      }}
    >
      {items.map((item) => (
        <li key={item.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0, overflowWrap: 'anywhere' }}>
          {item.icon && <ResumeIcon name={item.icon} size={Math.round(typography.bodySize * 1.4)} color={iconTint} stroke={iconStroke(style)} />}
          <span>{item.text}</span>
        </li>
      ))}
    </ul>
  )
}

function NameBlock({ doc, align }: { doc: ResumeDocument; align: 'left' | 'center' | 'right' }) {
  const { basics, typography, style } = doc
  const parts = basics.name.trim().split(/\s+/)
  const first = parts[0] ?? ''
  const rest = parts.slice(1).join(' ')
  const split = style.nameStyle === 'split'

  return (
    <h1
      style={{
        margin: 0,
        textAlign: align,
        fontFamily: headingFamily(doc),
        fontSize: `${typography.nameSize}pt`,
        lineHeight: 1.15,
        fontWeight: 700,
        textTransform: style.nameCase === 'upper' ? 'uppercase' : 'none'
      }}
    >
      {split ? (
        <>
          <span>{first}</span>
          {rest && <span style={{ fontWeight: 300, marginLeft: '0.3em' }}>{rest}</span>}
        </>
      ) : (
        basics.name
      )}
      {style.headlineInline && basics.label && (
        <span style={{ marginLeft: 12, fontFamily: FONT_STACKS[typography.fontFamily].css, fontSize: `${typography.bodySize + 3}pt`, fontStyle: 'italic', fontWeight: 400, textTransform: 'none' }}>{basics.label}</span>
      )}
    </h1>
  )
}

function LabelLine({ doc, align }: { doc: ResumeDocument; align: 'left' | 'center' | 'right' }) {
  const { basics, typography, style } = doc
  const split = style.nameStyle === 'split'
  return <p style={{ margin: 0, textAlign: align, fontStyle: split ? 'normal' : 'italic', fontSize: split ? `${typography.bodySize + 2.5}pt` : undefined }}>{basics.label}</p>
}

function Masthead({ doc, withContact }: { doc: ResumeDocument; withContact: boolean }) {
  const { typography, style } = doc
  const arrangement = resolveHeader(doc)
  const banner = style.banner && withContact && !hasSidebar(doc)
  const tone = banner ? '#FFFFFF' : iconColor(style, typography)
  const centered = style.headerAlign === 'center'

  if (!withContact) {
    const keys = [...arrangement.left, ...arrangement.right, ...arrangement.bottom].filter((key) => key === 'name' || key === 'label')
    return (
      <header>
        {headerElements(doc, keys).map((element, index) =>
          element.kind === 'name' ? (
            <NameBlock key={element.key} doc={doc} align="left" />
          ) : (
            <div key={element.key} style={{ marginTop: index ? 4 : 0 }}>
              <LabelLine doc={doc} align="left" />
            </div>
          )
        )}
      </header>
    )
  }

  const left = headerElements(doc, arrangement.left)
  const right = headerElements(doc, arrangement.right)
  const bottom = headerElements(doc, arrangement.bottom)
  const twoColumns = right.length > 0
  const ledger = style.contactStyle === 'ledger'

  const renderZone = (elements: HeaderElement[], align: 'left' | 'center' | 'right', ledgerZone: boolean) => {
    const nodes: ReactNode[] = []
    let group: HeaderElement[] = []
    const flush = () => {
      if (!group.length) return
      nodes.push(
        <div key={`contacts-${group[0].key}`} style={{ marginTop: nodes.length ? 8 : 0 }}>
          <ContactList
            doc={doc}
            items={group}
            direction="column"
            align={align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start'}
            iconTint={tone}
            ledger={ledgerZone}
          />
        </div>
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
        <div key={element.key} style={{ marginTop: nodes.length ? 4 : 0 }}>
          {element.kind === 'name' ? <NameBlock doc={doc} align={align} /> : <LabelLine doc={doc} align={align} />}
        </div>
      )
    }
    flush()
    return nodes
  }

  const leftAlign = twoColumns ? 'left' : centered ? 'center' : 'left'

  return (
    <header>
      {(left.length > 0 || twoColumns) && (
        <div style={{ display: twoColumns ? 'flex' : 'block', justifyContent: 'space-between', alignItems: twoColumns && ledger ? 'center' : 'flex-start', gap: 28 }}>
          <div style={{ minWidth: 0, flex: twoColumns ? 1 : undefined }}>{renderZone(left, leftAlign, false)}</div>
          {twoColumns && <div style={{ width: ledger ? '40%' : undefined, maxWidth: '46%' }}>{renderZone(right, 'right', ledger)}</div>}
        </div>
      )}
      {bottom.length > 0 && <ContactList doc={doc} items={bottom} direction="row" align={centered ? 'center' : 'flex-start'} iconTint={tone} />}
    </header>
  )
}

export function ResumePreview({ doc, id, ref }: ResumePreviewProps) {
  const { layout, typography, style } = doc
  const page = PAGE_PX[layout.pageSize]
  const pad = layout.marginIn * 96
  const accent = typography.accentColor
  const { main, side } = splitSections(doc)

  const decoration: CSSProperties =
    style.pageBackground === 'band'
      ? { backgroundImage: `linear-gradient(to bottom, ${accent} 0, ${accent} 12px, transparent 12px)`, backgroundSize: `100% ${page.height}px`, backgroundRepeat: 'repeat-y' }
      : style.pageBackground === 'edge'
        ? { backgroundImage: `linear-gradient(to right, ${accent} 0, ${accent} 10px, transparent 10px)` }
        : {}

  const base: CSSProperties = {
    width: page.width,
    boxSizing: 'border-box',
    fontFamily: FONT_STACKS[typography.fontFamily].css,
    fontSize: `${typography.bodySize}pt`,
    lineHeight: layout.lineHeight,
    color: typography.textColor,
    backgroundColor: pageColor(doc),
    ...decoration
  }

  if (!hasSidebar(doc)) {
    const banner: CSSProperties = style.banner
      ? { background: accent, color: '#fff', margin: `${-pad}px ${-pad}px 0`, padding: `${pad * 0.75}px ${pad}px 18px` }
      : {}
    return (
      <div id={id} ref={ref} style={{ ...base, padding: pad }}>
        <div style={banner}>
          <Masthead doc={doc} withContact />
        </div>
        {main.map((section) => (
          <SectionBlock key={section.id} section={section} doc={doc} />
        ))}
      </div>
    )
  }

  const theme = sidebarTheme(doc)
  const right = style.structure === 'sidebar-right'
  const sideWidth = Math.round(page.width * SIDEBAR_RATIO)
  const sidePad = Math.round(Math.max(20, pad * 0.6))

  const sidebar = (
    <aside
      key="side"
      style={{
        width: sideWidth,
        flexShrink: 0,
        boxSizing: 'border-box',
        padding: `${pad}px ${sidePad}px`,
        background: theme.background,
        color: theme.text,
        ...(style.sidebarTone === 'none' ? (right ? { borderLeft: `1px solid ${theme.rule}` } : { borderRight: `1px solid ${theme.rule}` }) : {})
      }}
    >
      <Heading doc={doc} text="Contact" icon="mail" theme={theme} />
      <ContactList doc={doc} items={headerElements(doc, sidebarContactKeys(doc))} direction="column" iconTint={theme.icon} color={theme.text} />
      {side.map((section) => (
        <SectionBlock key={section.id} section={section} doc={doc} theme={theme} />
      ))}
    </aside>
  )

  const content = (
    <div key="main" style={{ flex: 1, minWidth: 0, padding: pad }}>
      <Masthead doc={doc} withContact={false} />
      {main.map((section) => (
        <SectionBlock key={section.id} section={section} doc={doc} />
      ))}
    </div>
  )

  return (
    <div id={id} ref={ref} style={{ ...base, display: 'flex', alignItems: 'stretch' }}>
      {right ? [content, sidebar] : [sidebar, content]}
    </div>
  )
}
