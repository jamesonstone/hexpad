import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import * as path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import * as vscode from 'vscode';

async function dismissTypePicker(): Promise<void> {
  let done = false;
  const command = vscode.commands.executeCommand('hexpad.new').then(() => { done = true; });
  for (let attempt = 0; attempt < 40 && !done; attempt++) {
    await delay(50);
    await vscode.commands.executeCommand('workbench.action.closeQuickOpen');
  }
  assert.ok(done, 'Escape should dismiss the draft picker');
  await command;
}

async function selectFirstType(previous: vscode.TextDocument): Promise<vscode.TextEditor> {
  const command = vscode.commands.executeCommand('hexpad.new');
  for (let attempt = 0; attempt < 40 && vscode.window.activeTextEditor?.document === previous; attempt++) {
    await delay(50);
    await vscode.commands.executeCommand('workbench.action.acceptSelectedQuickOpenItem');
  }
  const draft = vscode.window.activeTextEditor;
  assert.ok(draft && draft.document !== previous, 'The picker should open a new editor');
  await command;
  return draft;
}

async function lineAfterCommentStart(editor: vscode.TextEditor, startLine = 0): Promise<number> {
  editor.selection = new vscode.Selection(startLine, 0, startLine, 0);
  await vscode.commands.executeCommand('cursorDown');
  for (let attempt = 0; attempt < 20 && editor.selection.active.line === startLine; attempt++) {
    await delay(25);
  }
  return editor.selection.active.line;
}

export async function run(): Promise<void> {
  const extension = vscode.extensions.getExtension('jamesonstone.hexpad');
  assert.ok(extension, 'VS Code should find the HexPad manifest');

  const original = await vscode.workspace.openTextDocument({ language: 'markdown', content: '# Keep me\n' });
  await vscode.window.showTextDocument(original);
  await dismissTypePicker();
  assert.equal(vscode.window.activeTextEditor?.document, original);
  await vscode.commands.executeCommand('hexpad.showInstructions');
  assert.equal(original.getText(), '# Keep me\n');
  assert.ok(extension.isActive, 'The contributed commands should activate HexPad');
  assert.deepEqual((await vscode.commands.getCommands()).filter((id) => id.startsWith('hexpad.')).sort(), [
    'hexpad.new',
    'hexpad.showInstructions'
  ]);

  const draft = await selectFirstType(original);
  assert.equal(vscode.window.activeTextEditor, draft);
  assert.equal(draft.document.languageId, 'markdown');
  assert.equal(draft.document.isUntitled, true);
  assert.match(draft.document.getText(), /^<!-- HexPad instructions: feat\n/);
  assert.match(draft.document.getText(), /\n# Goal\n\n…\n\n## Context\n\n## Done when\n$/);
  assert.equal(draft.document.getText(draft.selection), '…');
  assert.ok(await draft.edit((builder) => builder.replace(draft.selection, 'Add search to the archive.')));
  assert.match(draft.document.getText(), /\n# Goal\n\nAdd search to the archive\.\n\n/);
  const contextLine = draft.document.getText().split('\n').indexOf('## Context');
  assert.ok(await draft.edit((builder) => {
    builder.insert(new vscode.Position(contextLine + 1, 0), '\nThe archive already groups posts by year.\n');
  }));
  assert.match(draft.document.getText(), /\n## Context\n\nThe archive already groups posts by year\.\n\n## Done when\n/);

  const afterComment = draft.document.getText().split('\n').indexOf('-->') + 1;
  assert.equal(await lineAfterCommentStart(draft), afterComment, 'A folded comment should be skipped by the cursor');
  await vscode.commands.executeCommand('hexpad.showInstructions');
  assert.equal(await lineAfterCommentStart(draft), 1, 'Show Instructions should unfold the comment');

  const folder = await mkdtemp(path.join(tmpdir(), 'hexpad-reopen-'));
  try {
    const file = path.join(folder, 'draft.md');
    const introduction = '# Archive work\n\nThe `<!--` delimiter opens a comment.\n\n' +
      '```md\n<!-- HexPad instructions: fix\nExample only.\n-->\n```\n\n';
    await writeFile(file, introduction + draft.document.getText().replace('Describe who needs', 'Explain who needs'));
    const saved = await vscode.workspace.openTextDocument(vscode.Uri.file(file));
    const editor = await vscode.window.showTextDocument(saved);
    const startLine = introduction.split('\n').length - 1;
    await vscode.commands.executeCommand('editor.fold', { selectionLines: [startLine] });
    assert.equal(await lineAfterCommentStart(editor, startLine), startLine + afterComment);
    await vscode.commands.executeCommand('editor.fold', { selectionLines: [0] });
    assert.ok((await lineAfterCommentStart(editor)) > startLine, 'The folded title should hide the comment');
    await vscode.commands.executeCommand('hexpad.showInstructions');
    assert.equal(await lineAfterCommentStart(editor), 1, 'Show Instructions should unfold the enclosing heading');
    assert.equal(await lineAfterCommentStart(editor, startLine), startLine + 1);
    assert.match(saved.lineAt(startLine + 1).text, /^Explain who needs/);
    await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
