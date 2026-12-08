import * as vscode from 'vscode';

export async function insertTextToActiveEditor(text: string): Promise<boolean> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    void vscode.window.showWarningMessage('Hexpad needs an active editor to insert a template.');
    return false;
  }

  const selection = editor.selection;
  const editApplied = await editor.edit((editBuilder) => editBuilder.replace(selection, text));
  if (!editApplied) {
    void vscode.window.showWarningMessage('Hexpad could not insert the template. Try again in a writable editor.');
  }

  return editApplied;
}

export function warnIfUnexpectedDocumentType(): void {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    return;
  }

  const fileName = editor.document.fileName.toLowerCase();
  if (editor.document.languageId !== 'markdown' && editor.document.languageId !== 'plaintext' &&
    !fileName.endsWith('.md') && !fileName.endsWith('.txt')) {
    void vscode.window.showInformationMessage('Hexpad works best in Markdown or text documents (.md/.txt).');
  }
}
