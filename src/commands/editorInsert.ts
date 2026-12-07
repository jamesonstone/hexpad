import * as vscode from 'vscode';

export async function insertTextToActiveEditor(text: string): Promise<boolean> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    void vscode.window.showWarningMessage('Hexpad needs an active editor to insert a template.');
    return false;
  }

  const editApplied = await editor.edit((editBuilder) => {
    const selection = editor.selection;
    if (selection.isEmpty) {
      editBuilder.insert(selection.active, text);
      return;
    }

    editBuilder.replace(selection, text);
  });

  return editApplied;
}

export async function ensurePreferredDocumentType(): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    return;
  }

  const fileName = editor.document.fileName.toLowerCase();
  if (!fileName.endsWith('.md') && !fileName.endsWith('.txt')) {
    void vscode.window.showInformationMessage('Hexpad works best in Markdown or text documents (.md/.txt).');
  }
}
