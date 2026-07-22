import { describe, it, expect } from 'vitest'
import {
  parseColor,
  toHex,
  toRgb,
  toHsl,
  getColorConversions,
  isColor,
} from '../converters/color'

describe('parseColor', () => {
  it('parses 6-digit hex', () => {
    const result = parseColor('#ff0000')
    expect(result).not.toBeNull()
    expect(result!.rgba).toEqual([255, 0, 0, 1])
    expect(result!.format).toBe('hex')
  })

  it('parses 3-digit hex', () => {
    const result = parseColor('#f00')
    expect(result).not.toBeNull()
    expect(result!.rgba).toEqual([255, 0, 0, 1])
  })

  it('parses 8-digit hex with alpha', () => {
    const result = parseColor('#ff000080')
    expect(result).not.toBeNull()
    expect(result!.rgba[0]).toBe(255)
    expect(result!.rgba[3]).toBeCloseTo(0.5, 1)
  })

  it('parses rgb()', () => {
    const result = parseColor('rgb(255, 0, 0)')
    expect(result).not.toBeNull()
    expect(result!.rgba).toEqual([255, 0, 0, 1])
    expect(result!.format).toBe('rgb')
  })

  it('parses rgba() with alpha', () => {
    const result = parseColor('rgba(255, 0, 0, 0.5)')
    expect(result).not.toBeNull()
    expect(result!.rgba[3]).toBe(0.5)
  })

  it('parses hsl()', () => {
    const result = parseColor('hsl(0, 100%, 50%)')
    expect(result).not.toBeNull()
    expect(result!.rgba[0]).toBe(255)
    expect(result!.rgba[1]).toBe(0)
    expect(result!.rgba[2]).toBe(0)
    expect(result!.format).toBe('hsl')
  })

  it('parses named color', () => {
    const result = parseColor('red')
    expect(result).not.toBeNull()
    expect(result!.rgba).toEqual([255, 0, 0, 1])
    expect(result!.format).toBe('keyword')
  })

  it('returns null for invalid input', () => {
    expect(parseColor('notacolor')).toBeNull()
    expect(parseColor('#xyz')).toBeNull()
    expect(parseColor('')).toBeNull()
  })
})

describe('toHex', () => {
  it('formats without alpha', () => {
    expect(toHex([255, 0, 0, 1])).toBe('#ff0000')
  })

  it('formats with alpha', () => {
    const result = toHex([255, 0, 0, 0.5])
    expect(result).toBe('#ff000080')
  })

  it('pads single digit values', () => {
    expect(toHex([0, 0, 0, 1])).toBe('#000000')
  })
})

describe('toRgb', () => {
  it('formats without alpha', () => {
    expect(toRgb([255, 0, 0, 1])).toBe('rgb(255, 0, 0)')
  })

  it('formats with alpha', () => {
    expect(toRgb([255, 0, 0, 0.5])).toBe('rgba(255, 0, 0, 0.5)')
  })
})

describe('toHsl', () => {
  it('formats red', () => {
    expect(toHsl([255, 0, 0, 1])).toBe('hsl(0, 100%, 50%)')
  })

  it('formats with alpha', () => {
    const result = toHsl([255, 0, 0, 0.5])
    expect(result).toBe('hsla(0, 100%, 50%, 0.5)')
  })
})

describe('getColorConversions', () => {
  it('returns conversions for hex input', () => {
    const options = getColorConversions('#ff0000')
    const values = options.map(o => o.value)
    expect(values).toContain('rgb(255, 0, 0)')
    expect(values).toContain('hsl(0, 100%, 50%)')
    expect(values).toContain('red')
    // Should not contain hex since input is hex
    expect(values.some(v => v.startsWith('#'))).toBe(false)
  })

  it('returns conversions for rgb input', () => {
    const options = getColorConversions('rgb(0, 128, 255)')
    const values = options.map(o => o.value)
    expect(values.some(v => v.startsWith('#'))).toBe(true)
    expect(values.some(v => v.startsWith('hsl'))).toBe(true)
  })

  it('returns empty for invalid input', () => {
    expect(getColorConversions('notacolor')).toEqual([])
  })
})

describe('isColor', () => {
  it('detects hex', () => {
    expect(isColor('#fff')).toBe(true)
    expect(isColor('#ffffff')).toBe(true)
  })

  it('detects rgb', () => {
    expect(isColor('rgb(1, 2, 3)')).toBe(true)
  })

  it('detects named', () => {
    expect(isColor('rebeccapurple')).toBe(true)
  })

  it('rejects non-colors', () => {
    expect(isColor('hello')).toBe(false)
  })
})
