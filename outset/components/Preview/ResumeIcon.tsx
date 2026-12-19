import { iconPaths, type IconName } from '@/lib/icon-data'

interface ResumeIconProps {
  name: IconName
  size: number
  color: string
  stroke: number
}

export function ResumeIcon({ name, size, color, stroke }: ResumeIconProps) {
  const { paths, filled } = iconPaths(name)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? color : 'none'}
      stroke={filled ? 'none' : color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
      aria-hidden
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  )
}
