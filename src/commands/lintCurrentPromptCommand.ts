import * as vscode from 'vscode';
import { findPromptSectionLine, lintPromptText } from '../lint/promptLintRules';

export function isLintableDocument(document: vscode.TextDocument): boolean {
  if (document.languageId === 'markdown') {
    return true;
  }

  const fileName = document.fileName.toLowerCase();
  return fileName.endsWith('.md') || fileName.endsWith('.txt');
}

export function updatePromptDiagnostics(
  document: vscode.TextDocument,
  diagnostics: vscode.DiagnosticCollection
): void {
  const warnings = lintPromptText(document.getText());
  const diagnosticEntries = warnings.map((warning) => {
    const lineIndex = findPromptSectionLine(document.getText(), warning.section) ?? 0;
    const line = document.lineAt(lineIndex);
    const range = new vscode.Range(lineIndex, 0, lineIndex, line.text.length);
    return new vscode.Diagnostic(range, warning.message, vscode.DiagnosticSeverity.Warning);
  });

  diagnostics.set(document.uri, diagnosticEntries);
}

export function createLintCurrentPromptCommand(
  diagnostics: vscode.DiagnosticCollection,
  output: vscode.OutputChannel
): () => void {
  return () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      void vscode.window.showWarningMessage('Open a document before running Hexpad lint.');
      return;
    }

    const document = editor.document;
    if (!isLintableDocument(document)) {
      diagnostics.delete(document.uri);
      void vscode.window.showWarningMessage('Hexpad lint works with Markdown or text documents (.md/.txt).');
      return;
    }

    const warnings = lintPromptText(document.getText());
    updatePromptDiagnostics(document, diagnostics);

    output.clear();
    output.appendLine(`Hexpad lint: ${warnings.length} warning(s) in ${document.fileName}`);
    for (const warning of warnings) {
      output.appendLine(`- ${warning.message}`);
    }
    output.show(true);

    if (warnings.length === 0) {
      void vscode.window.showInformationMessage('Hexpad lint: all recommended sections are present.');
    } else {
      void vscode.window.showWarningMessage(`Hexpad lint found ${warnings.length} warning(s).`);
    }
  };
}
