import { PAGE_PX } from '@/lib/constants'
import { ResumePreview } from '@/components/Preview/ResumePreview'
import type { ResumeDocument } from '@/types/resume'

export function DocThumb({ doc, width }: { doc: ResumeDocument; width: number }) {
  const page = PAGE_PX[doc.layout.pageSize]
  const scale = width / page.width
  return (
    <div className="pointer-events-none select-none overflow-hidden bg-white" style={{ width, height: page.height * scale }} aria-hidden>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: page.width }}>
        <ResumePreview doc={doc} />
      </div>
    </div>
  )
}
