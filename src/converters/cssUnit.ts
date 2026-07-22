export type CssUnit = 'px' | 'rem' | 'em' | 'vw' | 'vh' | 'vmin' | 'vmax' | 'pt'

export const CSS_UNITS: CssUnit[] = ['px', 'rem', 'em', 'vw', 'vh', 'vmin', 'vmax', 'pt']

export interface UnitConversionConfig {
  rootFontSize: number
  parentFontSize: number
  viewportWidth: number
  viewportHeight: number
}

export const DEFAULT_CONFIG: UnitConversionConfig = {
  rootFontSize: 16,
  parentFontSize: 16,
  viewportWidth: 1920,
  viewportHeight: 1080,
}

/**
 * Convert any supported unit value to px (the bridge unit).
 */
export function toPx(value: number, unit: CssUnit, config: UnitConversionConfig): number {
  switch (unit) {
    case 'px':
      return value
    case 'rem':
      return value * config.rootFontSize
    case 'em':
      return value * config.parentFontSize
    case 'vw':
      return (value / 100) * config.viewportWidth
    case 'vh':
      return (value / 100) * config.viewportHeight
    case 'vmin':
      return (value / 100) * Math.min(config.viewportWidth, config.viewportHeight)
    case 'vmax':
      return (value / 100) * Math.max(config.viewportWidth, config.viewportHeight)
    case 'pt':
      return value * (96 / 72) // 1pt = 96/72 px
  }
}

/**
 * Convert a px value to the target unit.
 */
export function fromPx(px: number, unit: CssUnit, config: UnitConversionConfig): number {
  switch (unit) {
    case 'px':
      return px
    case 'rem':
      return px / config.rootFontSize
    case 'em':
      return px / config.parentFontSize
    case 'vw':
      return (px / config.viewportWidth) * 100
    case 'vh':
      return (px / config.viewportHeight) * 100
    case 'vmin':
      return (px / Math.min(config.viewportWidth, config.viewportHeight)) * 100
    case 'vmax':
      return (px / Math.max(config.viewportWidth, config.viewportHeight)) * 100
    case 'pt':
      return px / (96 / 72)
  }
}

/**
 * Convert a value from one unit to another.
 */
export function convertUnit(
  value: number,
  from: CssUnit,
  to: CssUnit,
  config: UnitConversionConfig
): number {
  const px = toPx(value, from, config)
  return fromPx(px, to, config)
}

/**
 * Format a converted number: remove trailing zeros, limit to 4 decimal places.
 */
export function formatNumber(n: number): string {
  const rounded = Math.round(n * 10000) / 10000
  return String(rounded)
}

/**
 * Parse a CSS value string like "16px", "1.5rem", "50vw".
 * Returns the numeric value and unit, or null if not a valid CSS unit value.
 */
export function parseCssValue(
  input: string
): { value: number; unit: CssUnit } | null {
  const match = input.trim().match(/^(-?[\d.]+)(px|rem|em|vw|vh|vmin|vmax|pt)$/)
  if (!match) return null
  const value = parseFloat(match[1])
  const unit = match[2] as CssUnit
  if (isNaN(value)) return null
  return { value, unit }
}

/**
 * Get all conversion options for a CSS value.
 * Returns Quick Pick items.
 */
export function getUnitConversions(
  input: string,
  config: UnitConversionConfig
): { label: string; value: string }[] {
  const parsed = parseCssValue(input)
  if (!parsed) return []

  const { value, unit } = parsed
  const options: { label: string; value: string }[] = []

  for (const target of CSS_UNITS) {
    if (target === unit) continue
    const converted = convertUnit(value, unit, target, config)
    const formatted = `${formatNumber(converted)}${target}`
    options.push({ label: formatted, value: formatted })
  }

  return options
}

/**
 * Regex to detect CSS unit values at a position in text.
 */
export const CSS_UNIT_PATTERN = /-?[\d.]+(?:px|rem|em|vw|vh|vmin|vmax|pt)\b/g
