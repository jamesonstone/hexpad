import * as vscode from 'vscode';
import { lintPromptText } from '../lint/promptLintRules';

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
    const warnings = lintPromptText(document.getText());

    const topLine = document.lineAt(0);
    const baseRange = new vscode.Range(0, 0, 0, topLine.text.length);
    const diagnosticEntries = warnings.map((warning) =>
      new vscode.Diagnostic(baseRange, warning.message, vscode.DiagnosticSeverity.Warning)
    );

    diagnostics.set(document.uri, diagnosticEntries);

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
