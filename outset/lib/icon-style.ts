import type { StyleConfig, TypographyConfig } from '@/types/resume'

export const STROKE_WIDTH = { light: 1.25, regular: 1.75, bold: 2.5 } as const

export const iconColor = (style: StyleConfig, typography: TypographyConfig) => {
  if (style.iconTone === 'dark') return typography.textColor
  if (style.iconTone === 'light') return '#8A94A6'
  return typography.accentColor
}

export const iconStroke = (style: StyleConfig) => STROKE_WIDTH[style.iconWeight] ?? STROKE_WIDTH.regular
