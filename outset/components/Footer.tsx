import { APP_NAME, CREATOR_NAME } from '@/lib/brand'

export function Footer() {
  return (
    <footer className="flex h-9 shrink-0 items-center justify-between border-t border-line bg-white px-6 text-xs text-ink/55">
      <p>
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved. Created by <span className="font-semibold text-ink/75">{CREATOR_NAME}</span>.
      </p>
      <p className="hidden sm:block">Private by design. Nothing is uploaded to a server.</p>
    </footer>
  )
}
