import convert from 'color-convert'

export interface ColorConversionOption {
  label: string
  value: string
}

/**
 * Try to parse a CSS named color. Returns [r, g, b] or null.
 */
function tryNamedColor(name: string): [number, number, number] | null {
  try {
    const rgb = convert.keyword.rgb(name)
    return rgb as [number, number, number]
  } catch {
    return null
  }
}

/**
 * Detect the format of a color string and parse it to RGBA [r, g, b, a].
 * Returns null if not a valid color.
 */
export function parseColor(
  input: string
): { rgba: [number, number, number, number]; format: string } | null {
  const trimmed = input.trim()

  // Hex: #rgb, #rgba, #rrggbb, #rrggbbaa
  const hexMatch = trimmed.match(
    /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
  )
  if (hexMatch) {
    const hex = hexMatch[1]
    let r: number, g: number, b: number, a = 1

    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16)
      g = parseInt(hex[1] + hex[1], 16)
      b = parseInt(hex[2] + hex[2], 16)
    } else if (hex.length === 4) {
      r = parseInt(hex[0] + hex[0], 16)
      g = parseInt(hex[1] + hex[1], 16)
      b = parseInt(hex[2] + hex[2], 16)
      a = parseInt(hex[3] + hex[3], 16) / 255
    } else if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16)
      g = parseInt(hex.slice(2, 4), 16)
      b = parseInt(hex.slice(4, 6), 16)
    } else {
      r = parseInt(hex.slice(0, 2), 16)
      g = parseInt(hex.slice(2, 4), 16)
      b = parseInt(hex.slice(4, 6), 16)
      a = parseInt(hex.slice(6, 8), 16) / 255
    }
    return { rgba: [r, g, b, a], format: 'hex' }
  }

  // rgb() / rgba()
  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/
  )
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1])
    const g = parseInt(rgbMatch[2])
    const b = parseInt(rgbMatch[3])
    let a = 1
    if (rgbMatch[4]) {
      a = rgbMatch[4].endsWith('%')
        ? parseFloat(rgbMatch[4]) / 100
        : parseFloat(rgbMatch[4])
    }
    return { rgba: [r, g, b, a], format: 'rgb' }
  }

  // hsl() / hsla()
  const hslMatch = trimmed.match(
    /^hsla?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/
  )
  if (hslMatch) {
    const h = parseFloat(hslMatch[1])
    const s = parseFloat(hslMatch[2])
    const l = parseFloat(hslMatch[3])
    let a = 1
    if (hslMatch[4]) {
      a = hslMatch[4].endsWith('%')
        ? parseFloat(hslMatch[4]) / 100
        : parseFloat(hslMatch[4])
    }
    const [r, g, b] = convert.hsl.rgb([h, s, l])
    return { rgba: [r, g, b, a], format: 'hsl' }
  }

  // Named color
  const lower = trimmed.toLowerCase()
  const namedRgb = tryNamedColor(lower)
  if (namedRgb) {
    return { rgba: [namedRgb[0], namedRgb[1], namedRgb[2], 1], format: 'keyword' }
  }

  return null
}

/**
 * Check if a string is a valid color value.
 */
export function isColor(text: string): boolean {
  return parseColor(text) !== null
}

/**
 * Format RGBA to hex string (always 6-digit lowercase, 8-digit if alpha < 1).
 */
export function toHex(rgba: [number, number, number, number]): string {
  const [r, g, b, a] = rgba
  const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0')
  if (a < 1) {
    return `#${hex(r)}${hex(g)}${hex(b)}${hex(a * 255)}`
  }
  return `#${hex(r)}${hex(g)}${hex(b)}`
}

/**
 * Format RGBA to rgb()/rgba() string.
 */
export function toRgb(rgba: [number, number, number, number]): string {
  const [r, g, b, a] = rgba
  if (a < 1) {
    return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${roundAlpha(a)})`
  }
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

/**
 * Format RGBA to hsl()/hsla() string.
 */
export function toHsl(rgba: [number, number, number, number]): string {
  const [r, g, b, a] = rgba
  const [h, s, l] = convert.rgb.hsl([r, g, b])
  const hRound = Math.round(h)
  const sRound = Math.round(s)
  const lRound = Math.round(l)
  if (a < 1) {
    return `hsla(${hRound}, ${sRound}%, ${lRound}%, ${roundAlpha(a)})`
  }
  return `hsl(${hRound}, ${sRound}%, ${lRound}%)`
}

function roundAlpha(a: number): number {
  return Math.round(a * 100) / 100
}

/**
 * Get all conversion options for a color input.
 * Returns Quick Pick items with color swatch preview.
 */
export function getColorConversions(input: string): ColorConversionOption[] {
  const parsed = parseColor(input)
  if (!parsed) return []

  const { rgba, format } = parsed
  const options: ColorConversionOption[] = []

  if (format !== 'hex') {
    options.push({ label: `\u25A0 ${toHex(rgba)}`, value: toHex(rgba) })
  }
  if (format !== 'rgb') {
    options.push({ label: `\u25A0 ${toRgb(rgba)}`, value: toRgb(rgba) })
  }
  if (format !== 'hsl') {
    options.push({ label: `\u25A0 ${toHsl(rgba)}`, value: toHsl(rgba) })
  }

  // Also offer named color if there's an exact match
  const hex6 = toHex([rgba[0], rgba[1], rgba[2], 1])
  try {
    const keyword = convert.hex.keyword(hex6.slice(1))
    if (keyword && format !== 'keyword') {
      options.push({ label: `\u25A0 ${keyword}`, value: keyword })
    }
  } catch {
    // No named color match
  }

  return options
}

/**
 * Regex to detect color tokens at a position in a line.
 */
export const COLOR_PATTERNS = [
  /#[0-9a-fA-F]{3,8}\b/g,
  /\brgba?\([^)]+\)/g,
  /\bhsla?\([^)]+\)/g,
]
