import type { SectionKind } from '@/types/resume'
import { iconPaths, type IconName } from '@/lib/icon-data'

export type { IconName }

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  const { paths, filled } = iconPaths(name)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={name === 'grip' ? 3 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  )
}

const KIND_ICONS: Record<SectionKind, IconName> = {
  summary: 'user',
  experience: 'briefcase',
  education: 'cap',
  skills: 'spark',
  projects: 'folder',
  courses: 'book',
  languages: 'globe',
  custom: 'star'
}

export const kindIcon = (kind: SectionKind) => KIND_ICONS[kind]
