import * as vscode from 'vscode'
import { convertNamingCommand } from './commands/naming'
import { convertColorCommand } from './commands/color'
import { convertCssUnitCommand } from './commands/cssUnit'

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      'formatConverter.convertNaming',
      convertNamingCommand
    ),
    vscode.commands.registerCommand(
      'formatConverter.convertColor',
      convertColorCommand
    ),
    vscode.commands.registerCommand(
      'formatConverter.convertCssUnit',
      convertCssUnitCommand
    )
  )
}

export function deactivate(): void {
  // Nothing to clean up
}
