import { createDefaultDocument, createSection, emptyItem, uid } from './defaults'
import { jsonResumeSchema, resumeFileSchema, type JsonResume } from './schema'
import type { ResumeDocument, ResumeFile, Section, SectionItem } from '@/types/resume'
import type { ZodError } from 'zod'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const describeIssues = (error: ZodError) =>
  error.issues
    .slice(0, 3)
    .map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`)
    .join('; ')

export const fileStem = (doc: ResumeDocument) =>
  (doc.meta.title || doc.basics.name || 'resume')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'resume'

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportResumeFile(doc: ResumeDocument) {
  const payload: ResumeFile = {
    format: 'resume',
    version: 1,
    exportedAt: new Date().toISOString(),
    document: doc
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `${fileStem(doc)}.resume`)
}

const dateParts = (value: string) => {
  const [startDate = '', endDate = ''] = value.split(/\s[–-]\s/)
  return { startDate, endDate: endDate === 'Present' ? '' : endDate }
}

const dateRange = (start?: string, end?: string) => {
  if (!start && !end) return ''
  return `${start ?? ''} – ${end || 'Present'}`
}

export function toJsonResume(doc: ResumeDocument): JsonResume {
  const itemsOf = (kind: Section['kind']) => doc.sections.filter((section) => section.kind === kind).flatMap((section) => section.items)
  const summary = doc.sections.find((section) => section.kind === 'summary')?.text ?? ''

  return {
    basics: {
      name: doc.basics.name,
      label: doc.basics.label,
      email: doc.basics.email,
      phone: doc.basics.phone,
      url: doc.basics.url,
      summary,
      location: { city: doc.basics.location },
      profiles: [
        { network: 'LinkedIn', url: doc.basics.linkedin },
        { network: 'GitHub', url: doc.basics.github },
        { network: 'Twitter', url: doc.basics.twitter }
      ].filter((profile) => profile.url)
    },
    work: itemsOf('experience').map((item) => ({
      name: item.subtitle,
      position: item.title,
      location: item.location,
      ...dateParts(item.date),
      highlights: item.bullets.filter(Boolean)
    })),
    education: itemsOf('education').map((item) => ({
      institution: item.subtitle,
      studyType: item.title,
      ...dateParts(item.date)
    })),
    skills: itemsOf('skills').map((item) => ({
      name: item.title,
      keywords: item.subtitle.split(',').map((keyword) => keyword.trim()).filter(Boolean)
    })),
    projects: itemsOf('projects').map((item) => ({
      name: item.title,
      description: item.subtitle,
      ...dateParts(item.date),
      highlights: item.bullets.filter(Boolean)
    }))
  }
}

export function exportJsonResume(doc: ResumeDocument) {
  const blob = new Blob([JSON.stringify(toJsonResume(doc), null, 2)], { type: 'application/json' })
  downloadBlob(blob, `${fileStem(doc)}.json`)
}

const sectionWith = (kind: Section['kind'], items: SectionItem[], columns: Section['columns'] = '1'): Section => ({
  ...createSection(kind),
  columns,
  items: items.length ? items : [emptyItem()]
})

export function fromJsonResume(data: JsonResume): ResumeDocument {
  const base = createDefaultDocument()
  const basics = data.basics ?? {}
  const location = [basics.location?.city, basics.location?.region].filter(Boolean).join(', ')
  const profile = (network: string) => {
    const hit = basics.profiles?.find((entry) => entry.network?.toLowerCase() === network)
    return hit?.url ?? hit?.username ?? ''
  }
  const sections: Section[] = []

  if (basics.summary) sections.push({ ...createSection('summary'), text: basics.summary })

  if (data.work?.length) {
    sections.push(
      sectionWith(
        'experience',
        data.work.map((job) => ({
          id: uid(),
          title: job.position ?? '',
          subtitle: job.name ?? '',
          date: dateRange(job.startDate, job.endDate),
          location: job.location ?? '',
          bullets: job.highlights?.length ? job.highlights : job.summary ? [job.summary] : []
        }))
      )
    )
  }

  if (data.education?.length) {
    sections.push(
      sectionWith(
        'education',
        data.education.map((school) => ({
          id: uid(),
          title: [school.studyType, school.area].filter(Boolean).join(' '),
          subtitle: school.institution ?? '',
          date: dateRange(school.startDate, school.endDate),
          location: '',
          bullets: school.score ? [`Score: ${school.score}`] : []
        }))
      )
    )
  }

  if (data.skills?.length) {
    sections.push(
      sectionWith(
        'skills',
        data.skills.map((skill) => ({
          id: uid(),
          title: skill.name ?? '',
          subtitle: (skill.keywords ?? []).join(', '),
          date: '',
          location: '',
          bullets: []
        })),
        '2'
      )
    )
  }

  if (data.projects?.length) {
    sections.push(
      sectionWith(
        'projects',
        data.projects.map((project) => ({
          id: uid(),
          title: project.name ?? '',
          subtitle: project.description ?? '',
          date: dateRange(project.startDate, project.endDate),
          location: project.url ?? '',
          bullets: project.highlights ?? []
        }))
      )
    )
  }

  return {
    ...base,
    meta: { ...base.meta, title: basics.name ? `${basics.name} resume` : 'Imported resume', contentHash: undefined },
    basics: {
      name: basics.name ?? '',
      label: basics.label ?? '',
      email: basics.email ?? '',
      phone: basics.phone ?? '',
      location,
      url: basics.url ?? '',
      linkedin: profile('linkedin'),
      github: profile('github'),
      twitter: profile('twitter') || profile('x'),
      birthDate: '',
      nationality: ''
    },
    sections: sections.length ? sections : base.sections
  }
}

export const readFileText = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('The file could not be read'))
    reader.readAsText(file)
  })

export async function importResumeFile(file: File): Promise<ResumeDocument> {
  const text = await readFileText(file)
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('This file is not valid JSON')
  }

  if (isRecord(raw) && raw.format === 'resume') {
    const parsed = resumeFileSchema.safeParse(raw)
    if (!parsed.success) throw new Error(`Invalid .resume file. ${describeIssues(parsed.error)}`)
    const { document: imported } = parsed.data
    const now = Date.now()
    return { ...imported, meta: { ...imported.meta, id: uid(), createdAt: now, updatedAt: now } }
  }

  const parsed = jsonResumeSchema.safeParse(raw)
  if (!parsed.success) throw new Error(`Invalid JSON Resume file. ${describeIssues(parsed.error)}`)
  return fromJsonResume(parsed.data)
}
