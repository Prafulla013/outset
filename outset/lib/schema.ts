import { z } from 'zod'

const sectionItemSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  subtitle: z.string(),
  date: z.string(),
  location: z.string(),
  bullets: z.array(z.string())
})

const sectionFormatSchema = z.object({
  layout: z.enum(['auto', 'entries', 'list', 'grid', 'inline', 'chips']).optional(),
  align: z.enum(['left', 'center', 'right', 'justify']).optional(),
  headingAlign: z.enum(['left', 'center', 'right']).optional(),
  entryLayout: z.enum(['stacked', 'dateLeft', 'metaRight', 'lines']).optional(),
  bullet: z.enum(['disc', 'dash', 'arrow', 'none']).optional(),
  spacing: z.enum(['compact', 'normal', 'relaxed']).optional(),
  hideDates: z.boolean().optional(),
  hideLocation: z.boolean().optional()
})

const sectionSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['summary', 'experience', 'education', 'skills', 'projects', 'courses', 'languages', 'custom']),
  heading: z.string(),
  columns: z.enum(['1', '2', '3', '60-40', '70-30', '80-20']),
  text: z.string(),
  icon: z.string().optional(),
  placement: z.enum(['main', 'side']).optional(),
  format: sectionFormatSchema.optional(),
  items: z.array(sectionItemSchema)
})

const layoutSchema = z.object({
  pageSize: z.enum(['A4', 'Letter']),
  marginIn: z.number().min(0.1).max(1.2),
  sectionGap: z.number().min(0).max(32),
  bulletGap: z.number().min(0).max(16),
  lineHeight: z.number().min(1).max(2)
})

const typographySchema = z.object({
  fontFamily: z.enum(['sans', 'serif', 'mono', 'inter', 'lato', 'poppins', 'plexsans', 'montserrat', 'merriweather', 'lora', 'playfair', 'garamond', 'baskerville', 'plexmono', 'jetbrains', 'raleway']),
  bodySize: z.number().min(6).max(18),
  headingSize: z.number().min(9).max(28),
  nameSize: z.number().min(12).max(60),
  textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  headingFont: z.union([z.literal('same'), z.enum(['sans', 'serif', 'mono', 'inter', 'lato', 'poppins', 'plexsans', 'montserrat', 'merriweather', 'lora', 'playfair', 'garamond', 'baskerville', 'plexmono', 'jetbrains', 'raleway'])]).optional()
})

const styleSchema = z.object({
  template: z.string(),
  headerAlign: z.enum(['left', 'center']),
  headingCase: z.enum(['upper', 'title']),
  headingStyle: z.enum(['rule', 'plain', 'bar', 'side', 'double', 'overline', 'tab']),
  headlineInline: z.boolean(),
  banner: z.boolean().default(false),
  bullet: z.enum(['disc', 'dash', 'arrow', 'none']).default('disc'),
  separator: z.enum(['pipe', 'dot', 'slash']).default('pipe'),
  sectionIcons: z.boolean().default(false),
  contactIcons: z.boolean().default(false),
  iconTone: z.enum(['accent', 'dark', 'light']).default('accent'),
  iconWeight: z.enum(['light', 'regular', 'bold']).default('regular'),
  contactWeight: z.enum(['regular', 'bold']).default('regular'),
  headingWeight: z.enum(['regular', 'semibold', 'bold']).default('bold'),
  nameStyle: z.enum(['normal', 'split']).default('normal'),
  nameCase: z.enum(['normal', 'upper']).default('normal'),
  contactStyle: z.enum(['default', 'ledger']).default('default'),
  titleWeight: z.enum(['regular', 'bold']).default('bold'),
  bulletColor: z.enum(['text', 'muted', 'accent']).default('text'),
  structure: z.enum(['single', 'sidebar-left', 'sidebar-right']).default('single'),
  sidebarTone: z.enum(['tint', 'dark', 'none']).default('tint'),
  entryLayout: z.enum(['stacked', 'dateLeft', 'metaRight', 'lines']).default('stacked'),
  headerLayout: z.enum(['stack', 'split']).default('stack'),
  headingTracking: z.enum(['normal', 'wide']).default('normal'),
  pageBackground: z.enum(['white', 'paper', 'cool', 'tint', 'band', 'edge']).default('white')
})

const headerKeySchema = z.enum(['name', 'label', 'email', 'phone', 'location', 'url', 'linkedin', 'github', 'twitter', 'birthDate', 'nationality'])

const headerSchema = z.object({
  left: z.array(headerKeySchema),
  right: z.array(headerKeySchema),
  bottom: z.array(headerKeySchema)
})

export const documentSchema = z.object({
  meta: z.object({
    id: z.string().min(1),
    title: z.string(),
    createdAt: z.number(),
    updatedAt: z.number(),
    contentHash: z.string().optional()
  }),
  basics: z.object({
    name: z.string(),
    label: z.string(),
    email: z.string(),
    phone: z.string(),
    location: z.string(),
    url: z.string(),
    linkedin: z.string().default(''),
    github: z.string().default(''),
    twitter: z.string().default(''),
    birthDate: z.string().default(''),
    nationality: z.string().default('')
  }),
  sections: z.array(sectionSchema),
  layout: layoutSchema,
  typography: typographySchema,
  style: styleSchema,
  header: headerSchema.optional()
})

export const resumeFileSchema = z.object({
  format: z.literal('resume'),
  version: z.literal(1),
  exportedAt: z.string(),
  document: documentSchema
})

const optionalText = z.string().optional()
const optionalList = z.array(z.string()).optional()

export const jsonResumeSchema = z.object({
  basics: z
    .object({
      name: optionalText,
      label: optionalText,
      email: optionalText,
      phone: optionalText,
      url: optionalText,
      summary: optionalText,
      profiles: z.array(z.object({ network: optionalText, username: optionalText, url: optionalText })).optional(),
      location: z.object({ city: optionalText, region: optionalText, countryCode: optionalText }).optional()
    })
    .optional(),
  work: z
    .array(
      z.object({
        name: optionalText,
        position: optionalText,
        location: optionalText,
        startDate: optionalText,
        endDate: optionalText,
        summary: optionalText,
        highlights: optionalList
      })
    )
    .optional(),
  education: z
    .array(
      z.object({
        institution: optionalText,
        area: optionalText,
        studyType: optionalText,
        startDate: optionalText,
        endDate: optionalText,
        score: optionalText
      })
    )
    .optional(),
  skills: z.array(z.object({ name: optionalText, keywords: optionalList })).optional(),
  projects: z
    .array(
      z.object({
        name: optionalText,
        description: optionalText,
        url: optionalText,
        startDate: optionalText,
        endDate: optionalText,
        highlights: optionalList
      })
    )
    .optional()
})

export type JsonResume = z.infer<typeof jsonResumeSchema>
