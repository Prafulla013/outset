'use client'

import { TextField } from '@/components/ui/Controls'
import { SaveButton } from '@/components/ui/SaveButton'
import { HeaderArranger } from './HeaderArranger'
import { useStudio } from '@/lib/store'
import { CONTACT_FIELDS } from '@/lib/contact'
import type { Basics } from '@/types/resume'

const IDENTITY: { key: keyof Basics; label: string; placeholder: string }[] = [
  { key: 'name', label: 'Full name', placeholder: 'John Smith' },
  { key: 'label', label: 'Headline', placeholder: 'Senior Product Engineer' }
]

export function ProfileEditor() {
  const basics = useStudio((state) => state.doc.basics)
  const update = useStudio((state) => state.update)

  return (
    <div className="space-y-5">
      {IDENTITY.map((field) => (
        <TextField
          key={field.key}
          label={field.label}
          placeholder={field.placeholder}
          value={basics[field.key]}
          onChange={(value) =>
            update((draft) => {
              draft.basics[field.key] = value
            }, `basics.${field.key}`)
          }
        />
      ))}
      <h3 className="pt-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink/60">Contact and links</h3>
      {CONTACT_FIELDS.map((field) => (
        <TextField
          key={field.key}
          icon={field.icon}
          label={field.label}
          placeholder={field.placeholder}
          value={basics[field.key] ?? ''}
          onChange={(value) =>
            update((draft) => {
              draft.basics[field.key] = value
            }, `basics.${field.key}`)
          }
        />
      ))}
      <div className="border-t border-line pt-5">
        <HeaderArranger />
      </div>
      <div className="rounded-xl border border-brand/25 bg-brand-soft p-4">
        <p className="mb-3 text-sm text-ink/70">Happy with your details? Save them to keep your place.</p>
        <SaveButton label="Save details" primary />
      </div>
    </div>
  )
}
