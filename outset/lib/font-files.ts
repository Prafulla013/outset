export interface WebFont {
  key: string
  family: string
  label: string
  generic: 'sans-serif' | 'serif' | 'monospace'
  regular: string
  bold: string
  italic: string
  light?: string
  semibold?: string
}

export const WEB_FONTS: WebFont[] = [
  { key: 'inter', family: 'Inter', label: 'Inter', generic: 'sans-serif', regular: 'inter-400.ttf', bold: 'inter-700.ttf', italic: 'inter-400i.ttf' },
  { key: 'lato', family: 'Lato', label: 'Lato', generic: 'sans-serif', regular: 'lato-400.ttf', bold: 'lato-700.ttf', italic: 'lato-400i.ttf' },
  { key: 'poppins', family: 'Poppins', label: 'Poppins', generic: 'sans-serif', regular: 'poppins-400.ttf', bold: 'poppins-700.ttf', italic: 'poppins-400i.ttf' },
  { key: 'plexsans', family: 'IBM Plex Sans', label: 'IBM Plex Sans', generic: 'sans-serif', regular: 'plexsans-400.ttf', bold: 'plexsans-700.ttf', italic: 'plexsans-400i.ttf' },
  { key: 'montserrat', family: 'Montserrat', label: 'Montserrat', generic: 'sans-serif', regular: 'montserrat-400.ttf', bold: 'montserrat-700.ttf', italic: 'montserrat-400i.ttf' },
  { key: 'merriweather', family: 'Merriweather', label: 'Merriweather', generic: 'serif', regular: 'merriweather-400.ttf', bold: 'merriweather-700.ttf', italic: 'merriweather-400i.ttf' },
  { key: 'lora', family: 'Lora', label: 'Lora', generic: 'serif', regular: 'lora-400.ttf', bold: 'lora-700.ttf', italic: 'lora-400i.ttf' },
  { key: 'playfair', family: 'Playfair Display', label: 'Playfair Display', generic: 'serif', regular: 'playfair-400.ttf', bold: 'playfair-700.ttf', italic: 'playfair-400i.ttf' },
  { key: 'garamond', family: 'EB Garamond', label: 'EB Garamond', generic: 'serif', regular: 'garamond-400.ttf', bold: 'garamond-700.ttf', italic: 'garamond-400i.ttf' },
  { key: 'baskerville', family: 'Libre Baskerville', label: 'Libre Baskerville', generic: 'serif', regular: 'baskerville-400.ttf', bold: 'baskerville-700.ttf', italic: 'baskerville-400i.ttf' },
  { key: 'plexmono', family: 'IBM Plex Mono', label: 'IBM Plex Mono', generic: 'monospace', regular: 'plexmono-400.ttf', bold: 'plexmono-700.ttf', italic: 'plexmono-400i.ttf' },
  { key: 'jetbrains', family: 'JetBrains Mono', label: 'JetBrains Mono', generic: 'monospace', regular: 'jetbrains-400.ttf', bold: 'jetbrains-700.ttf', italic: 'jetbrains-400i.ttf' },
  { key: 'raleway', family: 'Raleway', label: 'Raleway', generic: 'sans-serif', regular: 'raleway-400.ttf', bold: 'raleway-700.ttf', italic: 'raleway-400i.ttf', light: 'raleway-300.ttf', semibold: 'raleway-600.ttf' }
]
