import type { Basics } from '@/types/resume'
import type { IconName } from './icon-data'

type ContactKey = 'email' | 'phone' | 'location' | 'url' | 'linkedin' | 'github' | 'twitter' | 'birthDate' | 'nationality'

export const CONTACT_FIELDS: { key: ContactKey; icon: IconName; label: string; placeholder: string; prefix?: string }[] = [
  { key: 'email', icon: 'mail', label: 'Email', placeholder: 'name@example.com' },
  { key: 'phone', icon: 'phone', label: 'Phone', placeholder: '+1 415 555 0142' },
  { key: 'location', icon: 'pin', label: 'Address', placeholder: 'City, Country' },
  { key: 'url', icon: 'globe', label: 'Website', placeholder: 'yoursite.com' },
  { key: 'linkedin', icon: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/you' },
  { key: 'github', icon: 'github', label: 'GitHub', placeholder: 'github.com/you' },
  { key: 'twitter', icon: 'twitter', label: 'X (Twitter)', placeholder: '@you' },
  { key: 'birthDate', icon: 'calendar', label: 'Date of birth', placeholder: '14 March 1991', prefix: 'Born ' },
  { key: 'nationality', icon: 'flag', label: 'Nationality', placeholder: 'Canadian' }
]

export interface ContactItem {
  key: ContactKey
  icon: IconName
  text: string
  plain: string
}

export const contactItems = (basics: Basics): ContactItem[] =>
  CONTACT_FIELDS.filter((field) => (basics[field.key] ?? '').trim()).map((field) => {
    const text = basics[field.key].trim()
    return { key: field.key, icon: field.icon, text, plain: `${field.prefix ?? ''}${text}` }
  })

export const contactLine = (basics: Basics, separator: string) =>
  contactItems(basics)
    .map((item) => item.plain)
    .join(separator)
