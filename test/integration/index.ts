import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import * as vscode from 'vscode';

async function diagnosticsFor(document: vscode.TextDocument, count: number): Promise<vscode.Diagnostic[]> {
  for (let attempt = 0; attempt < 40; attempt++) {
    const diagnostics = vscode.languages.getDiagnostics(document.uri).filter((entry) => entry.source === 'Hexpad');
    if (diagnostics.length === count) {
      return diagnostics;
    }
    await delay(50);
  }
  throw new Error(`Expected ${count} HexPad diagnostics for ${document.uri}`);
}

export async function run(): Promise<void> {
  const extension = vscode.extensions.getExtension('jamesonstone.hexpad');
  assert.ok(extension, 'VS Code should find the HexPad manifest');

  const document = await vscode.workspace.openTextDocument({ language: 'markdown', content: 'Keep me\nReplace me\n' });
  const editor = await vscode.window.showTextDocument(document);
  editor.selection = new vscode.Selection(1, 0, 1, 'Replace me'.length);
  await vscode.commands.executeCommand('hexpad.insertIntentHeader');
  assert.ok(extension.isActive, 'A palette command should activate the extension');
  assert.match(document.getText(), /^Keep me\n## Purpose/);
  assert.ok(!document.getText().includes('Replace me'));
  await diagnosticsFor(document, 0);

  // A view item dispatches this command with its template ID.
  await vscode.commands.executeCommand('hexpad.templates.focus');
  await vscode.window.showTextDocument(document);
  const end = document.positionAt(document.getText().length);
  editor.selection = new vscode.Selection(end, end);
  await vscode.commands.executeCommand('hexpad.insertTemplateFromView', 'bugfix-prompt-skeleton');
  assert.match(document.getText(), /- Regression risks\n$/);

  const edit = (text: string) =>
    editor.edit((builder) => builder.replace(new vscode.Range(0, 0, document.lineCount, 0), text));
  assert.ok(await edit('## Purpose\nDo the work.\n'));
  await vscode.commands.executeCommand('hexpad.lintCurrentPrompt');
  const warnings = await diagnosticsFor(document, 4);
  assert.ok(warnings.every((warning) => warning.severity === vscode.DiagnosticSeverity.Warning));
  assert.ok(await edit('## Purpose\nDo the work.\n## Scope\nOne file.\n## Constraints\nNo new dependencies.\n' +
    '## Validation\nRun tests.\n## Output Format\nA summary.\n'));
  await diagnosticsFor(document, 0);

  const draftCommand = vscode.commands.executeCommand('hexpad.newPromptDraft');
  for (let attempt = 0; attempt < 40 && vscode.window.activeTextEditor?.document === document; attempt++) {
    await delay(50);
    await vscode.commands.executeCommand('workbench.action.acceptSelectedQuickOpenItem');
  }
  const draft = vscode.window.activeTextEditor;
  assert.ok(draft && draft.document !== document, 'The draft command should open a new editor');
  await draftCommand;
  assert.equal(draft.document.languageId, 'markdown');
  assert.equal(draft.document.isUntitled, true);
  assert.equal(draft.document.getText(draft.selection), 'TBD');
  assert.match(draft.document.getText(), /<!-- .* -->/);
}
