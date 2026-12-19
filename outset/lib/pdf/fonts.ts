import { Font } from '@react-pdf/renderer'
import { WEB_FONTS } from '@/lib/font-files'

let registered = false

const fontBase = () => (globalThis as { __FONT_BASE__?: string }).__FONT_BASE__ ?? ''

export function registerFonts() {
  if (registered) return
  registered = true
  Font.registerHyphenationCallback((word) => [word])
  for (const font of WEB_FONTS) {
    Font.register({ family: font.family, src: `${fontBase()}/fonts/${font.regular}` })
    Font.register({ family: `${font.family} Bold`, src: `${fontBase()}/fonts/${font.bold}` })
    Font.register({ family: `${font.family} Italic`, src: `${fontBase()}/fonts/${font.italic}` })
    if (font.light) Font.register({ family: `${font.family} Light`, src: `${fontBase()}/fonts/${font.light}` })
    if (font.semibold) Font.register({ family: `${font.family} SemiBold`, src: `${fontBase()}/fonts/${font.semibold}` })
  }
}
