import {
  camelCase,
  pascalCase,
  snakeCase,
  kebabCase,
  constantCase,
} from 'change-case'

export type NamingFormat =
  | 'camelCase'
  | 'PascalCase'
  | 'snake_case'
  | 'kebab-case'
  | 'SCREAMING_SNAKE_CASE'

export const NAMING_OPTIONS: { label: string; format: NamingFormat }[] = [
  { label: 'camelCase', format: 'camelCase' },
  { label: 'PascalCase', format: 'PascalCase' },
  { label: 'snake_case', format: 'snake_case' },
  { label: 'kebab-case', format: 'kebab-case' },
  { label: 'SCREAMING_SNAKE_CASE', format: 'SCREAMING_SNAKE_CASE' },
]

const converters: Record<NamingFormat, (input: string) => string> = {
  camelCase,
  PascalCase: pascalCase,
  snake_case: snakeCase,
  'kebab-case': kebabCase,
  SCREAMING_SNAKE_CASE: constantCase,
}

/**
 * Convert a string to the target naming format.
 * change-case handles word splitting internally:
 * - consecutive uppercase treated as acronym (HTML -> one word)
 * - digits treated as separate words
 * - non-ASCII characters treated as separators
 */
export function convertNaming(input: string, target: NamingFormat): string {
  const trimmed = input.trim()
  if (!trimmed) return input
  return converters[target](trimmed)
}

/**
 * Check if a string looks like an identifier (naming-convertible).
 * Matches sequences of letters, digits, underscores, hyphens.
 */
export function isIdentifier(text: string): boolean {
  return /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(text.trim())
}

/**
 * Extract identifier tokens from a text block,
 * skipping string literals and comments.
 * Returns ranges [start, end] of each identifier.
 */
export function extractIdentifiers(
  text: string
): { token: string; start: number; end: number }[] {
  const results: { token: string; start: number; end: number }[] = []

  // Remove string literals and comments, replacing with spaces to preserve indices
  const cleaned = text
    // Block comments
    .replace(/\/\*[\s\S]*?\*\//g, m => ' '.repeat(m.length))
    // Line comments
    .replace(/\/\/[^\n]*/g, m => ' '.repeat(m.length))
    // Double-quoted strings
    .replace(/"(?:[^"\\]|\\.)*"/g, m => ' '.repeat(m.length))
    // Single-quoted strings
    .replace(/'(?:[^'\\]|\\.)*'/g, m => ' '.repeat(m.length))
    // Template literals
    .replace(/`(?:[^`\\]|\\.)*`/g, m => ' '.repeat(m.length))

  // Match identifier-like tokens (letters, digits, underscore, hyphen)
  const tokenRegex = /[a-zA-Z_][a-zA-Z0-9_-]*/g
  let match: RegExpExecArray | null
  while ((match = tokenRegex.exec(cleaned)) !== null) {
    results.push({
      token: match[0],
      start: match.index,
      end: match.index + match[0].length,
    })
  }

  return results
}
