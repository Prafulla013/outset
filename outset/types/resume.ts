export type SectionKind = 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'courses' | 'languages' | 'custom'
export type IconTone = 'accent' | 'dark' | 'light'
export type IconWeight = 'light' | 'regular' | 'bold'
export type TextWeight = 'regular' | 'bold'
export type SectionLayout = 'auto' | 'entries' | 'list' | 'grid' | 'inline' | 'chips'
export type SectionAlign = 'left' | 'center' | 'right' | 'justify'
export type EntrySpacing = 'compact' | 'normal' | 'relaxed'
export type PageBackground = 'white' | 'paper' | 'cool' | 'tint' | 'band' | 'edge'
export type HeadingStyle = 'rule' | 'plain' | 'bar' | 'side' | 'double' | 'overline' | 'tab'
export type HeadingWeight = 'regular' | 'semibold' | 'bold'
export type NameStyle = 'normal' | 'split'
export type NameCase = 'normal' | 'upper'
export type ContactStyle = 'default' | 'ledger'
export type TitleWeight = 'regular' | 'bold'
export type BulletColor = 'text' | 'muted' | 'accent'
export type Structure = 'single' | 'sidebar-left' | 'sidebar-right'
export type SidebarTone = 'tint' | 'dark' | 'none'
export type EntryLayout = 'stacked' | 'dateLeft' | 'metaRight' | 'lines'
export type HeaderLayout = 'stack' | 'split'
export type HeadingTracking = 'normal' | 'wide'
export type BulletStyle = 'disc' | 'dash' | 'arrow' | 'none'
export type SeparatorStyle = 'pipe' | 'dot' | 'slash'
export type TemplateCategory = 'simple' | 'classic' | 'modern' | 'creative' | 'special'
export type ColumnPreset = '1' | '2' | '3' | '60-40' | '70-30' | '80-20'
export type PageSize = 'A4' | 'Letter'
export type FontFamilyKey =
  | 'sans'
  | 'serif'
  | 'mono'
  | 'inter'
  | 'lato'
  | 'poppins'
  | 'plexsans'
  | 'montserrat'
  | 'merriweather'
  | 'lora'
  | 'playfair'
  | 'garamond'
  | 'baskerville'
  | 'plexmono'
  | 'jetbrains'
  | 'raleway'

export interface Basics {
  name: string
  label: string
  email: string
  phone: string
  location: string
  url: string
  linkedin: string
  github: string
  twitter: string
  birthDate: string
  nationality: string
}

export interface SectionFormat {
  layout?: SectionLayout
  align?: SectionAlign
  headingAlign?: 'left' | 'center' | 'right'
  entryLayout?: EntryLayout
  bullet?: BulletStyle
  spacing?: EntrySpacing
  hideDates?: boolean
  hideLocation?: boolean
}

export interface SectionItem {
  id: string
  title: string
  subtitle: string
  date: string
  location: string
  bullets: string[]
}

export interface Section {
  id: string
  kind: SectionKind
  heading: string
  columns: ColumnPreset
  text: string
  icon?: string
  placement?: 'main' | 'side'
  format?: SectionFormat
  items: SectionItem[]
}

export interface LayoutConfig {
  pageSize: PageSize
  marginIn: number
  sectionGap: number
  bulletGap: number
  lineHeight: number
}

export interface TypographyConfig {
  fontFamily: FontFamilyKey
  bodySize: number
  headingSize: number
  nameSize: number
  textColor: string
  accentColor: string
  headingFont?: FontFamilyKey | 'same'
}

export interface StyleConfig {
  template: string
  headerAlign: 'left' | 'center'
  headingCase: 'upper' | 'title'
  headingStyle: HeadingStyle
  headlineInline: boolean
  banner: boolean
  bullet: BulletStyle
  separator: SeparatorStyle
  sectionIcons: boolean
  contactIcons: boolean
  iconTone: IconTone
  iconWeight: IconWeight
  contactWeight: TextWeight
  headingWeight: HeadingWeight
  nameStyle: NameStyle
  nameCase: NameCase
  contactStyle: ContactStyle
  titleWeight: TitleWeight
  bulletColor: BulletColor
  structure: Structure
  sidebarTone: SidebarTone
  entryLayout: EntryLayout
  headerLayout: HeaderLayout
  headingTracking: HeadingTracking
  pageBackground: PageBackground
}

export interface ResumeMeta {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  contentHash?: string
}

export interface ResumeDocument {
  meta: ResumeMeta
  basics: Basics
  sections: Section[]
  layout: LayoutConfig
  typography: TypographyConfig
  style: StyleConfig
  header?: HeaderArrangement
}

export type HeaderKey = 'name' | 'label' | 'email' | 'phone' | 'location' | 'url' | 'linkedin' | 'github' | 'twitter' | 'birthDate' | 'nationality'

export interface HeaderArrangement {
  left: HeaderKey[]
  right: HeaderKey[]
  bottom: HeaderKey[]
}

export interface ResumeFile {
  format: 'resume'
  version: 1
  exportedAt: string
  document: ResumeDocument
}

export interface SessionRow {
  id: string
  doc: ResumeDocument
  updatedAt: number
}

export interface AstSegment {
  x: number
  text: string
}

export interface AstLine {
  y: number
  text: string
  segments: AstSegment[]
  columnLike: boolean
}

export interface AstPage {
  page: number
  width: number
  height: number
  lines: AstLine[]
}

export interface AtsAst {
  pages: AstPage[]
  plainText: string
  columnLineRatio: number
}

export type CheckStatus = 'pass' | 'warn' | 'fail'

export interface AtsCheck {
  id: string
  label: string
  status: CheckStatus
  detail: string
}

export interface AtsReport {
  score: number
  checks: AtsCheck[]
  ast: AtsAst | null
  generatedAt: number
}

export interface KeywordResult {
  term: string
  jobCount: number
  resumeCount: number
}

export interface KeywordReport {
  coverage: number
  matched: KeywordResult[]
  missing: KeywordResult[]
}

export interface FitSettings {
  layout: LayoutConfig
  typography: TypographyConfig
}

export interface FitResult extends FitSettings {
  fitted: boolean
  scale: number
}
