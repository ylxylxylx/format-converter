import * as vscode from 'vscode'
import {
  parseColor,
  getColorConversions,
  toHex,
  toRgb,
  toHsl,
  COLOR_PATTERNS,
} from '../converters/color'

export async function convertColorCommand(): Promise<void> {
  const editor = vscode.window.activeTextEditor
  if (!editor) return

  const document = editor.document
  const selections = editor.selections

  // Collect color ranges
  const colorRanges: { range: vscode.Range; text: string }[] = []

  for (const selection of selections) {
    if (selection.isEmpty) {
      // No selection: try to find a color token at cursor position
      const line = document.lineAt(selection.active.line)
      const lineText = line.text
      const cursorChar = selection.active.character

      const found = findColorAtPosition(lineText, cursorChar)
      if (found) {
        const range = new vscode.Range(
          selection.active.line,
          found.start,
          selection.active.line,
          found.end
        )
        colorRanges.push({ range, text: found.text })
      }
    } else {
      const text = document.getText(selection).trim()
      if (parseColor(text)) {
        colorRanges.push({ range: selection, text })
      }
    }
  }

  if (colorRanges.length === 0) {
    vscode.window.showInformationMessage(
      'Format Converter: No color value found at cursor.'
    )
    return
  }

  // Use the first color for the Quick Pick preview
  const primaryColor = colorRanges[0].text
  const options = getColorConversions(primaryColor)

  if (options.length === 0) {
    vscode.window.showInformationMessage(
      'Format Converter: Unable to parse the color value.'
    )
    return
  }

  const picked = await vscode.window.showQuickPick(
    options.map(opt => ({ label: opt.label, value: opt.value })),
    { placeHolder: `Convert ${primaryColor} to...` }
  )

  if (!picked) return

  // Determine target format from the picked value
  const targetValue = picked.value

  // For multiple colors, convert each to the same target format
  await editor.edit(editBuilder => {
    for (const { range, text } of colorRanges) {
      const converted = convertToSameFormat(text, targetValue)
      editBuilder.replace(range, converted)
    }
  })
}

/**
 * Find a color token at a given character position in a line.
 */
function findColorAtPosition(
  lineText: string,
  cursorChar: number
): { text: string; start: number; end: number } | null {
  for (const pattern of COLOR_PATTERNS) {
    pattern.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = pattern.exec(lineText)) !== null) {
      const start = match.index
      const end = start + match[0].length
      if (cursorChar >= start && cursorChar <= end) {
        if (parseColor(match[0])) {
          return { text: match[0], start, end }
        }
      }
    }
  }

  // Check named colors: get word at cursor
  const wordMatch = lineText.slice(0, cursorChar).match(/[a-zA-Z]*$/)
  const wordAfter = lineText.slice(cursorChar).match(/^[a-zA-Z]*/)
  if (wordMatch && wordAfter) {
    const word = wordMatch[0] + wordAfter[0]
    const start = cursorChar - wordMatch[0].length
    const end = cursorChar + wordAfter[0].length
    if (parseColor(word)) {
      return { text: word, start, end }
    }
  }

  return null
}

/**
 * Convert a color to the same format as the target example.
 */
function convertToSameFormat(source: string, targetExample: string): string {
  const options = getColorConversions(source)
  // Find the option that matches the target format
  const match = options.find(opt => opt.value === targetExample)
  if (match) return match.value

  // If exact match not found (different source color), detect format and convert
  const parsed = parseColor(source)
  if (!parsed) return source

  // Detect target format from the example
  if (targetExample.startsWith('#')) {
    return toHex(parsed.rgba)
  }
  if (targetExample.startsWith('rgb')) {
    return toRgb(parsed.rgba)
  }
  if (targetExample.startsWith('hsl')) {
    return toHsl(parsed.rgba)
  }

  // Named color or fallback
  return options[0]?.value ?? source
}
