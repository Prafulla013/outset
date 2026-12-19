import type { FitSettings } from '@/types/resume'

const round1 = (value: number) => Math.round(value * 10) / 10
const round2 = (value: number) => Math.round(value * 100) / 100

export function applyCompression(base: FitSettings, level: number): FitSettings {
  const t = Math.min(1, Math.max(0, level))
  const spacing = Math.min(1, t / 0.5)
  const type = Math.max(0, (t - 0.5) / 0.5)
  const keep = (factor: number) => 1 - (1 - factor) * spacing

  const { layout, typography } = base
  return {
    layout: {
      ...layout,
      marginIn: Math.min(layout.marginIn, Math.max(0.45, round2(layout.marginIn * keep(0.72)))),
      sectionGap: Math.min(layout.sectionGap, Math.max(6, Math.round(layout.sectionGap * keep(0.5)))),
      bulletGap: Math.min(layout.bulletGap, Math.max(1, Math.round(layout.bulletGap * keep(0.5)))),
      lineHeight: Math.min(layout.lineHeight, Math.max(1.15, round2(1 + (layout.lineHeight - 1) * keep(0.55))))
    },
    typography: {
      ...typography,
      bodySize: Math.min(typography.bodySize, Math.max(8.5, round1(typography.bodySize * (1 - 0.14 * type)))),
      headingSize: Math.min(typography.headingSize, Math.max(9, round1(typography.headingSize * (1 - 0.1 * type)))),
      nameSize: Math.min(typography.nameSize, Math.max(18, round1(typography.nameSize * (1 - 0.12 * type))))
    }
  }
}

export interface Compression {
  level: number
  fitted: boolean
}

export function findCompression(base: FitSettings, targetPages: number, measurePages: (settings: FitSettings) => number): Compression {
  if (measurePages(base) <= targetPages) return { level: 0, fitted: true }
  if (measurePages(applyCompression(base, 1)) > targetPages) return { level: 1, fitted: false }

  let low = 0
  let high = 1
  for (let step = 0; step < 14; step += 1) {
    const middle = (low + high) / 2
    if (measurePages(applyCompression(base, middle)) <= targetPages) high = middle
    else low = middle
  }
  return { level: high, fitted: true }
}

export const pagesFor = (contentHeight: number, capacity: number) => {
  if (capacity <= 0) return 1
  return Math.max(1, Math.ceil((contentHeight - 0.5) / capacity))
}
