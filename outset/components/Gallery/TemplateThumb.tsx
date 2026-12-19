import { DocThumb } from '@/components/ui/DocThumb'
import { applyTemplate, type TemplatePreset } from '@/lib/templates'
import type { ResumeDocument } from '@/types/resume'

export function TemplateThumb({ doc, preset, width }: { doc: ResumeDocument; preset: TemplatePreset; width: number }) {
  return <DocThumb doc={applyTemplate(doc, preset)} width={width} />
}
