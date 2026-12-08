import * as vscode from 'vscode';
import { lintPromptText, PromptLintWarning } from '../lint/promptLintRules';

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
): PromptLintWarning[] {
  const warnings = lintPromptText(document.getText());
  const diagnosticEntries = warnings.map((warning) => {
    const line = document.lineAt(warning.line);
    const diagnostic = new vscode.Diagnostic(line.range, warning.message, vscode.DiagnosticSeverity.Warning);
    diagnostic.source = 'Hexpad';
    diagnostic.code = warning.code;
    return diagnostic;
  });

  diagnostics.set(document.uri, diagnosticEntries);
  return warnings;
}

export function createLintCurrentPromptCommand(
  diagnostics: vscode.DiagnosticCollection,
  output: vscode.OutputChannel,
  onLinted: (document: vscode.TextDocument) => void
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

    const warnings = updatePromptDiagnostics(document, diagnostics);
    onLinted(document);

    output.clear();
    output.appendLine(`Hexpad lint: ${warnings.length} warning(s) in ${document.fileName}`);
    for (const warning of warnings) {
      output.appendLine(`- ${warning.message}`);
    }
    output.show(true);

    if (warnings.length === 0) {
      void vscode.window.showInformationMessage('Hexpad lint: all recommended sections are complete.');
    } else {
      void vscode.window.showWarningMessage(`Hexpad lint found ${warnings.length} warning(s).`);
    }
  };
}
