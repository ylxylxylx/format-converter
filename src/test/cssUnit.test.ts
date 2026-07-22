import { describe, it, expect } from 'vitest'
import {
  toPx,
  fromPx,
  convertUnit,
  formatNumber,
  parseCssValue,
  getUnitConversions,
  DEFAULT_CONFIG,
  UnitConversionConfig,
} from '../converters/cssUnit'

describe('toPx', () => {
  it('px stays px', () => {
    expect(toPx(16, 'px', DEFAULT_CONFIG)).toBe(16)
  })

  it('rem to px', () => {
    expect(toPx(1, 'rem', DEFAULT_CONFIG)).toBe(16)
    expect(toPx(2.5, 'rem', DEFAULT_CONFIG)).toBe(40)
  })

  it('em to px', () => {
    expect(toPx(1, 'em', DEFAULT_CONFIG)).toBe(16)
  })

  it('vw to px', () => {
    expect(toPx(100, 'vw', DEFAULT_CONFIG)).toBe(1920)
    expect(toPx(50, 'vw', DEFAULT_CONFIG)).toBe(960)
  })

  it('vh to px', () => {
    expect(toPx(100, 'vh', DEFAULT_CONFIG)).toBe(1080)
  })

  it('vmin to px', () => {
    expect(toPx(100, 'vmin', DEFAULT_CONFIG)).toBe(1080)
  })

  it('vmax to px', () => {
    expect(toPx(100, 'vmax', DEFAULT_CONFIG)).toBe(1920)
  })

  it('pt to px', () => {
    expect(toPx(72, 'pt', DEFAULT_CONFIG)).toBe(96)
  })
})

describe('fromPx', () => {
  it('px to rem', () => {
    expect(fromPx(16, 'rem', DEFAULT_CONFIG)).toBe(1)
    expect(fromPx(32, 'rem', DEFAULT_CONFIG)).toBe(2)
  })

  it('px to vw', () => {
    expect(fromPx(1920, 'vw', DEFAULT_CONFIG)).toBe(100)
    expect(fromPx(960, 'vw', DEFAULT_CONFIG)).toBe(50)
  })

  it('px to pt', () => {
    expect(fromPx(96, 'pt', DEFAULT_CONFIG)).toBe(72)
  })
})

describe('convertUnit', () => {
  it('rem to px', () => {
    expect(convertUnit(1, 'rem', 'px', DEFAULT_CONFIG)).toBe(16)
  })

  it('px to rem', () => {
    expect(convertUnit(16, 'px', 'rem', DEFAULT_CONFIG)).toBe(1)
  })

  it('vw to px', () => {
    expect(convertUnit(50, 'vw', 'px', DEFAULT_CONFIG)).toBe(960)
  })

  it('rem to vw', () => {
    const result = convertUnit(1, 'rem', 'vw', DEFAULT_CONFIG)
    expect(result).toBeCloseTo(0.8333, 3)
  })

  it('respects custom config', () => {
    const config: UnitConversionConfig = {
      rootFontSize: 14,
      parentFontSize: 14,
      viewportWidth: 375,
      viewportHeight: 667,
    }
    expect(convertUnit(1, 'rem', 'px', config)).toBe(14)
    expect(convertUnit(100, 'vw', 'px', config)).toBe(375)
  })
})

describe('formatNumber', () => {
  it('removes trailing zeros', () => {
    expect(formatNumber(1.0)).toBe('1')
    expect(formatNumber(2.50)).toBe('2.5')
  })

  it('limits to 4 decimal places', () => {
    expect(formatNumber(1.23456789)).toBe('1.2346')
  })

  it('handles integers', () => {
    expect(formatNumber(16)).toBe('16')
  })
})

describe('parseCssValue', () => {
  it('parses px', () => {
    expect(parseCssValue('16px')).toEqual({ value: 16, unit: 'px' })
  })

  it('parses rem', () => {
    expect(parseCssValue('1.5rem')).toEqual({ value: 1.5, unit: 'rem' })
  })

  it('parses vw', () => {
    expect(parseCssValue('50vw')).toEqual({ value: 50, unit: 'vw' })
  })

  it('parses negative values', () => {
    expect(parseCssValue('-10px')).toEqual({ value: -10, unit: 'px' })
  })

  it('returns null for invalid input', () => {
    expect(parseCssValue('hello')).toBeNull()
    expect(parseCssValue('16')).toBeNull()
    expect(parseCssValue('px')).toBeNull()
    expect(parseCssValue('')).toBeNull()
  })
})

describe('getUnitConversions', () => {
  it('returns all other units', () => {
    const options = getUnitConversions('16px', DEFAULT_CONFIG)
    const values = options.map(o => o.value)
    expect(values).toContain('1rem')
    expect(values).toContain('1em')
    expect(values).toContain('12pt')
    expect(values.some(v => v.endsWith('px'))).toBe(false)
  })

  it('returns empty for invalid input', () => {
    expect(getUnitConversions('hello', DEFAULT_CONFIG)).toEqual([])
  })
})
