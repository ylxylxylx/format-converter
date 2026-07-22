import * as vscode from 'vscode'
import {
  NAMING_OPTIONS,
  convertNaming,
  isIdentifier,
  extractIdentifiers,
  NamingFormat,
} from '../converters/naming'

export async function convertNamingCommand(): Promise<void> {
  const editor = vscode.window.activeTextEditor
  if (!editor) return

  const document = editor.document
  const selections = editor.selections

  // Collect ranges to convert
  const ranges: vscode.Range[] = []

  for (const selection of selections) {
    if (selection.isEmpty) {
      // No selection: try to get word at cursor
      const wordRange = document.getWordRangeAtPosition(
        selection.active,
        /[a-zA-Z_][a-zA-Z0-9_-]*/
      )
      if (wordRange) {
        const word = document.getText(wordRange)
        if (isIdentifier(word)) {
          ranges.push(wordRange)
        }
      }
    } else {
      const text = document.getText(selection)
      if (isIdentifier(text)) {
        // Entire selection is a single identifier
        ranges.push(selection)
      } else {
        // Multi-token selection: extract identifiers, skip strings/comments
        const tokens = extractIdentifiers(text)
        for (const token of tokens) {
          if (isIdentifier(token.token)) {
            const startPos = document.positionAt(
              document.offsetAt(selection.start) + token.start
            )
            const endPos = document.positionAt(
              document.offsetAt(selection.start) + token.end
            )
            ranges.push(new vscode.Range(startPos, endPos))
          }
        }
      }
    }
  }

  if (ranges.length === 0) {
    vscode.window.showInformationMessage(
      'Format Converter: No convertible identifier found at cursor.'
    )
    return
  }

  // Show Quick Pick for target format
  const picked = await vscode.window.showQuickPick(
    NAMING_OPTIONS.map(opt => ({
      label: opt.label,
      format: opt.format,
    })),
    { placeHolder: 'Select target naming format' }
  )

  if (!picked) return

  const target = picked.format as NamingFormat

  // Apply all replacements in a single edit (one undo step)
  await editor.edit(editBuilder => {
    for (const range of ranges) {
      const original = document.getText(range)
      const converted = convertNaming(original, target)
      editBuilder.replace(range, converted)
    }
  })
}
