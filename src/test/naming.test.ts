import { describe, it, expect } from 'vitest'
import { convertNaming, isIdentifier, extractIdentifiers } from '../converters/naming'

describe('convertNaming', () => {
  it('camelCase -> snake_case', () => {
    expect(convertNaming('myVariableName', 'snake_case')).toBe('my_variable_name')
  })

  it('camelCase -> PascalCase', () => {
    expect(convertNaming('myVariableName', 'PascalCase')).toBe('MyVariableName')
  })

  it('camelCase -> kebab-case', () => {
    expect(convertNaming('myVariableName', 'kebab-case')).toBe('my-variable-name')
  })

  it('camelCase -> SCREAMING_SNAKE_CASE', () => {
    expect(convertNaming('myVariableName', 'SCREAMING_SNAKE_CASE')).toBe('MY_VARIABLE_NAME')
  })

  it('snake_case -> camelCase', () => {
    expect(convertNaming('my_variable_name', 'camelCase')).toBe('myVariableName')
  })

  it('kebab-case -> PascalCase', () => {
    expect(convertNaming('my-component-name', 'PascalCase')).toBe('MyComponentName')
  })

  it('handles consecutive uppercase as acronym', () => {
    expect(convertNaming('parseHTMLDocument', 'snake_case')).toBe('parse_html_document')
  })

  it('handles XMLHttpRequest', () => {
    expect(convertNaming('XMLHttpRequest', 'snake_case')).toBe('xml_http_request')
  })

  it('handles digits as separate words', () => {
    expect(convertNaming('item2Value', 'kebab-case')).toBe('item2-value')
  })

  it('handles SCREAMING_SNAKE input', () => {
    expect(convertNaming('MAX_RETRY_COUNT', 'camelCase')).toBe('maxRetryCount')
  })

  it('returns empty string for empty input', () => {
    expect(convertNaming('', 'camelCase')).toBe('')
  })

  it('handles single word', () => {
    expect(convertNaming('hello', 'PascalCase')).toBe('Hello')
  })
})

describe('isIdentifier', () => {
  it('accepts camelCase', () => {
    expect(isIdentifier('myVar')).toBe(true)
  })

  it('accepts snake_case', () => {
    expect(isIdentifier('my_var')).toBe(true)
  })

  it('accepts kebab-case', () => {
    expect(isIdentifier('my-var')).toBe(true)
  })

  it('rejects strings with spaces', () => {
    expect(isIdentifier('my var')).toBe(false)
  })

  it('rejects strings starting with digit', () => {
    expect(isIdentifier('2fast')).toBe(false)
  })

  it('rejects empty string', () => {
    expect(isIdentifier('')).toBe(false)
  })
})

describe('extractIdentifiers', () => {
  it('extracts identifiers from code', () => {
    const text = 'const myVar = getValue()'
    const tokens = extractIdentifiers(text)
    const names = tokens.map(t => t.token)
    expect(names).toContain('const')
    expect(names).toContain('myVar')
    expect(names).toContain('getValue')
  })

  it('skips string literals', () => {
    const text = 'const x = "hello world"'
    const tokens = extractIdentifiers(text)
    const names = tokens.map(t => t.token)
    expect(names).not.toContain('hello')
    expect(names).not.toContain('world')
  })

  it('skips comments', () => {
    const text = 'const x = 1 // myComment'
    const tokens = extractIdentifiers(text)
    const names = tokens.map(t => t.token)
    expect(names).not.toContain('myComment')
  })

  it('skips block comments', () => {
    const text = 'const x = /* blockComment */ 1'
    const tokens = extractIdentifiers(text)
    const names = tokens.map(t => t.token)
    expect(names).not.toContain('blockComment')
  })
})
