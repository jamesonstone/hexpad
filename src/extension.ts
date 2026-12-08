import * as vscode from 'vscode';
import { openDraftChat } from './commands/draftChat';
import { DRAFT_PLACEHOLDER, DRAFT_TYPES, isInstructionBlock, renderPromptDraft } from './drafts/promptDrafts';

const INSTRUCTIONS_HINT = 'Open a draft created with HexPad: New to show its instructions.';

function leadingInstructionRange(document: vscode.TextDocument): vscode.FoldingRange | undefined {
  const text = document.getText();
  const opening = text.indexOf('<!--');
  if (opening < 0) {
    return undefined;
  }
  const beforeComment = text.slice(0, opening).trim();
  if (beforeComment && !/^[^\r\n]+\r?\n=+$/.test(beforeComment)) {
    return undefined;
  }
  const close = text.indexOf('-->', opening);
  if (close < 0) {
    return undefined;
  }
  const start = document.positionAt(opening).line;
  const end = document.positionAt(close).line;
  if (isInstructionBlock(document.lineAt(start).text, document.lineAt(end).text)) {
    return new vscode.FoldingRange(start, end, vscode.FoldingRangeKind.Comment);
  }
  return undefined;
}

async function markdownFoldingRanges(document: vscode.TextDocument): Promise<vscode.FoldingRange[]> {
  try {
    await vscode.extensions.getExtension('vscode.markdown-language-features')?.activate();
    return await vscode.commands.executeCommand<vscode.FoldingRange[]>('vscode.executeFoldingRangeProvider', document.uri) ?? [];
  } catch {
    return [];
  }
}

async function newDraft(): Promise<void> {
  const draftType = await vscode.window.showQuickPick(DRAFT_TYPES, {
    title: 'HexPad: New',
    placeHolder: 'Choose a draft type'
  });
  if (!draftType) {
    return;
  }

  const { content, instructionLine, placeholderLine } = renderPromptDraft(draftType);
  const document = await vscode.workspace.openTextDocument({ language: 'markdown', content });
  const editor = await vscode.window.showTextDocument(document, {
    preview: false,
    selection: new vscode.Range(placeholderLine, 0, placeholderLine, DRAFT_PLACEHOLDER.length)
  });
  if (vscode.window.activeTextEditor === editor) {
    await vscode.commands.executeCommand('editor.fold', { selectionLines: [instructionLine] });
    await openDraftChat(editor);
  }
}

async function showInstructions(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (editor?.document.languageId !== 'markdown') {
    void vscode.window.showInformationMessage(INSTRUCTIONS_HINT);
    return;
  }

  const { document } = editor;
  const version = document.version;
  const ranges = await markdownFoldingRanges(document);
  if (vscode.window.activeTextEditor !== editor || document.version !== version) {
    return;
  }
  const block = ranges.find((range) =>
    range.kind === vscode.FoldingRangeKind.Comment &&
    isInstructionBlock(document.lineAt(range.start).text, document.lineAt(range.end).text)
  ) ?? leadingInstructionRange(document);
  if (!block) {
    void vscode.window.showInformationMessage(INSTRUCTIONS_HINT);
    return;
  }

  await vscode.commands.executeCommand('editor.unfold', {
    selectionLines: [block.start],
    direction: 'up',
    levels: Number.MAX_SAFE_INTEGER
  });
  editor.revealRange(
    new vscode.Range(block.start, 0, block.end, 0),
    vscode.TextEditorRevealType.InCenterIfOutsideViewport
  );
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('hexpad.new', newDraft),
    vscode.commands.registerCommand('hexpad.showInstructions', showInstructions)
  );
}
