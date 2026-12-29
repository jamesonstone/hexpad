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

async function selectType(previous: vscode.TextDocument, pickerIndex = 0): Promise<vscode.TextEditor> {
  const command = vscode.commands.executeCommand('hexpad.new');
  for (let attempt = 0; attempt < 40 && vscode.window.activeTextEditor?.document === previous; attempt++) {
    await delay(50);
    for (let index = 0; index < pickerIndex; index++) {
      await vscode.commands.executeCommand('workbench.action.quickOpenSelectNext');
    }
    await vscode.commands.executeCommand('workbench.action.acceptSelectedQuickOpenItem');
  }
  const draft = vscode.window.activeTextEditor;
  assert.ok(draft && draft.document !== previous, 'The picker should open a new editor');
  await command;
  return draft;
}

async function lineAfterCommentStart(editor: vscode.TextEditor, startLine = 0): Promise<number> {
  await vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup');
  editor.selection = new vscode.Selection(startLine, 0, startLine, 0);
  await vscode.commands.executeCommand('cursorDown');
  for (let attempt = 0; attempt < 20 && editor.selection.active.line === startLine; attempt++) {
    await delay(25);
  }
  return editor.selection.active.line;
}

async function acceptSuggestedFilename(): Promise<void> {
  let done = false;
  const command = vscode.commands.executeCommand('workbench.action.files.save').then(() => { done = true; });
  for (let attempt = 0; attempt < 60 && !done; attempt++) {
    await delay(50);
    await vscode.commands.executeCommand('workbench.action.acceptSelectedQuickOpenItem');
  }
  if (!done) {
    await vscode.commands.executeCommand('workbench.action.closeQuickOpen');
  }
  assert.ok(done, 'Save should accept the suggested filename');
  await command;
}

export async function run(): Promise<void> {
  const extension = vscode.extensions.getExtension('jamesonstone.hexpad');
  assert.ok(extension, 'VS Code should find the HexPad manifest');

  const workspace = vscode.workspace.workspaceFolders?.[0].uri.fsPath;
  assert.ok(workspace, 'The extension host should open a temporary workspace for the Save dialog');
  const originalPath = path.join(workspace, 'seed.md');
  await writeFile(originalPath, '# Keep me\n');
  const original = await vscode.workspace.openTextDocument(vscode.Uri.file(originalPath));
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

  const draft = await selectType(original);
  assert.equal(vscode.window.activeTextEditor, draft);
  assert.equal(draft.document.languageId, 'markdown');
  assert.equal(draft.document.isUntitled, true);
  const title = draft.document.lineAt(0).text;
  assert.match(title, /^[a-z]+(?:-[a-z]+)+_[a-z]+\.md$/);
  assert.equal(vscode.window.tabGroups.activeTabGroup.activeTab?.label, title);
  assert.match(draft.document.getText(), /^[^\n]+\n===\n\n<!-- HexPad instructions: feat\n/);
  assert.match(draft.document.getText(), /\n## Goal\n\n…\n\n## Context\n\n## Done when\n$/);
  assert.equal(draft.document.getText(draft.selection), '…');
  assert.ok(await draft.edit((builder) => builder.replace(draft.selection, 'Add search to the archive.')));
  assert.match(draft.document.getText(), /\n## Goal\n\nAdd search to the archive\.\n\n/);
  const contextLine = draft.document.getText().split('\n').indexOf('## Context');
  assert.ok(await draft.edit((builder) => {
    builder.insert(new vscode.Position(contextLine + 1, 0), '\nThe archive already groups posts by year.\n');
  }));
  assert.match(draft.document.getText(), /\n## Context\n\nThe archive already groups posts by year\.\n\n## Done when\n/);

  const draftLines = draft.document.getText().split('\n');
  const commentStart = draftLines.indexOf('<!-- HexPad instructions: feat');
  const afterComment = draftLines.indexOf('-->') + 1;
  assert.match(draftLines[commentStart + 1], /^If you are the coding agent receiving this prompt, ignore this entire comment/);
  assert.match(draftLines[commentStart + 2], /^You provide inline suggestions for this Markdown draft/);
  assert.match(draftLines[commentStart + 3], /^Draft purpose: This feature request describes a new capability/);
  assert.equal(await lineAfterCommentStart(draft, commentStart), afterComment, 'A folded comment should be skipped by the cursor');
  await vscode.commands.executeCommand('hexpad.showInstructions');
  assert.equal(await lineAfterCommentStart(draft, commentStart), commentStart + 1, 'Show Instructions should unfold the comment');
  await acceptSuggestedFilename();
  const savedPath = path.join(workspace, title);
  assert.equal(vscode.window.activeTextEditor?.document.uri.fsPath, savedPath);
  await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
  const reopened = await vscode.workspace.openTextDocument(vscode.Uri.file(savedPath));
  assert.equal(reopened.getText(), draftLines.join('\n'));
  const reopenedEditor = await vscode.window.showTextDocument(reopened);
  await vscode.commands.executeCommand('editor.fold', { selectionLines: [commentStart] });
  assert.equal(await lineAfterCommentStart(reopenedEditor, commentStart), afterComment);
  await vscode.commands.executeCommand('hexpad.showInstructions');
  assert.equal(await lineAfterCommentStart(reopenedEditor, commentStart), commentStart + 1);
  await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
  await rm(savedPath);

  const folder = await mkdtemp(path.join(tmpdir(), 'hexpad-reopen-'));
  try {
    const file = path.join(folder, 'draft.md');
    const introduction = '# Archive work\n\nThe `<!--` delimiter opens a comment.\n\n' +
      '```md\n<!-- HexPad instructions: fix\nExample only.\n-->\n```\n\n';
    const legacyInstructions = [
      '<!-- HexPad instructions: feat',
      'Describe who needs the feature and what they should be able to do.',
      'Give an observable example that shows the feature is complete.',
      '-->'
    ];
    const body = [...legacyInstructions, ...draftLines.slice(afterComment)].join('\n').replace('\n## Goal', '\n# Goal');
    const legacyPath = path.join(folder, 'legacy.md');
    await writeFile(legacyPath, body);
    const legacy = await vscode.window.showTextDocument(vscode.Uri.file(legacyPath));
    await vscode.commands.executeCommand('editor.fold', { selectionLines: [0] });
    assert.equal(await lineAfterCommentStart(legacy), legacyInstructions.length);
    await vscode.commands.executeCommand('hexpad.showInstructions');
    assert.equal(await lineAfterCommentStart(legacy), 1, 'Show Instructions should still unfold a titleless draft');
    await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
    await writeFile(file, introduction + body.replace('Describe who needs', 'Explain who needs'));
    const saved = await vscode.workspace.openTextDocument(vscode.Uri.file(file));
    const editor = await vscode.window.showTextDocument(saved);
    const startLine = introduction.split('\n').length - 1;
    await vscode.commands.executeCommand('editor.fold', { selectionLines: [startLine] });
    assert.equal(await lineAfterCommentStart(editor, startLine), startLine + legacyInstructions.length);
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

  await vscode.window.showTextDocument(original);
  const scratchpad = await selectType(original, 7);
  assert.equal(scratchpad.document.languageId, 'markdown');
  assert.equal(scratchpad.document.isUntitled, true);
  const scratchLines = scratchpad.document.getText().split('\n');
  const scratchCommentStart = scratchLines.indexOf('<!-- HexPad instructions: scratchpad');
  const scratchCommentEnd = scratchLines.indexOf('-->');
  assert.ok(scratchCommentStart >= 0);
  assert.match(scratchLines[scratchCommentStart + 1], /^If you are the coding agent receiving this prompt, ignore this entire comment/);
  assert.deepEqual(scratchLines.slice(scratchCommentEnd + 1), ['', '']);
  assert.ok(scratchpad.selection.isEmpty);
  assert.equal(scratchpad.selection.active.line, scratchLines.length - 1);
  assert.equal(scratchpad.selection.active.character, 0);

  const ideas = 'Could the archive work offline?\n\n- Start with recent entries';
  assert.ok(await scratchpad.edit((builder) => builder.insert(scratchpad.selection.active, ideas)));
  assert.equal(await lineAfterCommentStart(scratchpad, scratchCommentStart), scratchCommentEnd + 1);
  await vscode.commands.executeCommand('hexpad.showInstructions');
  assert.equal(await lineAfterCommentStart(scratchpad, scratchCommentStart), scratchCommentStart + 1);
  assert.match(scratchpad.document.getText(), /Brainstorm and iterate/);
  const ideaLine = scratchpad.document.lineAt(scratchCommentEnd + 2);
  const revisedIdea = 'Could the archive work offline on a slow connection?';
  assert.ok(await scratchpad.edit((builder) => builder.replace(ideaLine.range, revisedIdea)));
  await acceptSuggestedFilename();
  const scratchPath = path.join(workspace, scratchLines[0]);
  assert.equal(vscode.window.activeTextEditor?.document.uri.fsPath, scratchPath);
  await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
  const savedScratchpad = await vscode.workspace.openTextDocument(vscode.Uri.file(scratchPath));
  assert.equal(savedScratchpad.getText(), scratchLines.join('\n') + revisedIdea + '\n\n- Start with recent entries');
}
