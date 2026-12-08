import * as vscode from 'vscode';
import {
  createLintCurrentPromptCommand,
  isLintableDocument,
  updatePromptDiagnostics
} from './commands/lintCurrentPromptCommand';
import {
  createDirectInsertCommand,
  createInsertTemplateByIdCommand,
  createNewPromptDraftCommand
} from './commands/templateCommands';
import { TemplateTreeProvider } from './views/templateTreeProvider';

export function activate(context: vscode.ExtensionContext): void {
  const diagnostics = vscode.languages.createDiagnosticCollection('hexpad');
  const output = vscode.window.createOutputChannel('Hexpad Lint');
  const treeProvider = new TemplateTreeProvider();
  const lintedDocuments = new WeakSet<vscode.TextDocument>();

  context.subscriptions.push(
    diagnostics,
    output,
    vscode.workspace.onDidCloseTextDocument((document) => diagnostics.delete(document.uri)),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (event.contentChanges.length > 0 && lintedDocuments.has(event.document) && isLintableDocument(event.document)) {
        updatePromptDiagnostics(event.document, diagnostics);
      }
    }),
    vscode.window.registerTreeDataProvider('hexpad.templates', treeProvider),
    vscode.commands.registerCommand('hexpad.newPromptDraft', createNewPromptDraftCommand()),
    vscode.commands.registerCommand('hexpad.newPromptDraftWithPrefill', createNewPromptDraftCommand(true)),
    vscode.commands.registerCommand('hexpad.insertIntentHeader', createDirectInsertCommand('hexpad.insertIntentHeader')),
    vscode.commands.registerCommand(
      'hexpad.insertCodingAgentSkeleton',
      createDirectInsertCommand('hexpad.insertCodingAgentSkeleton')
    ),
    vscode.commands.registerCommand(
      'hexpad.insertBugfixPromptSkeleton',
      createDirectInsertCommand('hexpad.insertBugfixPromptSkeleton')
    ),
    vscode.commands.registerCommand('hexpad.insertSpecPromptSkeleton', createDirectInsertCommand('hexpad.insertSpecPromptSkeleton')),
    vscode.commands.registerCommand('hexpad.insertTemplateFromView', createInsertTemplateByIdCommand()),
    vscode.commands.registerCommand(
      'hexpad.lintCurrentPrompt',
      createLintCurrentPromptCommand(diagnostics, output, (document) => lintedDocuments.add(document))
    )
  );
}

export function deactivate(): void {
  // no-op
}
