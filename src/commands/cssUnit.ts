import * as vscode from 'vscode'
import {
  parseCssValue,
  getUnitConversions,
  convertUnit,
  formatNumber,
  CSS_UNIT_PATTERN,
  UnitConversionConfig,
  CssUnit,
} from '../converters/cssUnit'

function getConfig(): UnitConversionConfig {
  const config = vscode.workspace.getConfiguration('formatConverter')
  return {
    rootFontSize: config.get<number>('rootFontSize', 16),
    parentFontSize: config.get<number>('parentFontSize', 16),
    viewportWidth: config.get<number>('viewportWidth', 1920),
    viewportHeight: config.get<number>('viewportHeight', 1080),
  }
}

export async function convertCssUnitCommand(): Promise<void> {
  const editor = vscode.window.activeTextEditor
  if (!editor) return

  const document = editor.document
  const selections = editor.selections
  const config = getConfig()

  // Collect CSS unit value ranges
  const unitRanges: { range: vscode.Range; text: string }[] = []

  for (const selection of selections) {
    if (selection.isEmpty) {
      // No selection: find CSS unit value at cursor
      const line = document.lineAt(selection.active.line)
      const lineText = line.text
      const cursorChar = selection.active.character

      const found = findCssUnitAtPosition(lineText, cursorChar)
      if (found) {
        const range = new vscode.Range(
          selection.active.line,
          found.start,
          selection.active.line,
          found.end
        )
        unitRanges.push({ range, text: found.text })
      }
    } else {
      const text = document.getText(selection).trim()
      if (parseCssValue(text)) {
        unitRanges.push({ range: selection, text })
      }
    }
  }

  if (unitRanges.length === 0) {
    vscode.window.showInformationMessage(
      'Format Converter: No CSS unit value found at cursor.'
    )
    return
  }

  // Use the first value for the Quick Pick
  const primaryValue = unitRanges[0].text
  const options = getUnitConversions(primaryValue, config)

  if (options.length === 0) {
    vscode.window.showInformationMessage(
      'Format Converter: Unable to parse the CSS value.'
    )
    return
  }

  const picked = await vscode.window.showQuickPick(
    options.map(opt => ({ label: opt.label, value: opt.value })),
    { placeHolder: `Convert ${primaryValue} to...` }
  )

  if (!picked) return

  // Determine target unit from the picked value
  const targetParsed = parseCssValue(picked.value)
  if (!targetParsed) return
  const targetUnit = targetParsed.unit

  // Apply conversion to all ranges
  await editor.edit(editBuilder => {
    for (const { range, text } of unitRanges) {
      const parsed = parseCssValue(text)
      if (!parsed) continue
      const converted = convertUnit(parsed.value, parsed.unit, targetUnit, config)
      editBuilder.replace(range, `${formatNumber(converted)}${targetUnit}`)
    }
  })
}

/**
 * Find a CSS unit value at a given character position in a line.
 */
function findCssUnitAtPosition(
  lineText: string,
  cursorChar: number
): { text: string; start: number; end: number } | null {
  CSS_UNIT_PATTERN.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = CSS_UNIT_PATTERN.exec(lineText)) !== null) {
    const start = match.index
    const end = start + match[0].length
    if (cursorChar >= start && cursorChar <= end) {
      return { text: match[0], start, end }
    }
  }
  return null
}
