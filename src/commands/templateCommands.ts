import * as vscode from 'vscode';
import { insertTextToActiveEditor, warnIfUnexpectedDocumentType } from './editorInsert';
import { BUILTIN_TEMPLATES, getTemplateById } from '../templates/builtinTemplates';
import { renderTemplate } from '../templates/templateEngine';
import { PromptTemplate, TemplateId, TemplateVariables } from '../types/templates';

const DIRECT_COMMAND_MAP: Record<string, TemplateId> = {
  'hexpad.insertIntentHeader': 'intent-header',
  'hexpad.insertCodingAgentSkeleton': 'coding-agent-skeleton',
  'hexpad.insertBugfixPromptSkeleton': 'bugfix-prompt-skeleton',
  'hexpad.insertSpecPromptSkeleton': 'spec-prompt-skeleton'
};

async function collectTemplateVariables(): Promise<TemplateVariables | undefined> {
  const task = await vscode.window.showInputBox({
    title: 'Hexpad Prompt Variables',
    prompt: 'Task (optional)',
    placeHolder: 'e.g., Add optimistic UI for comment posting'
  });
  if (task === undefined) {
    return undefined;
  }

  const scope = await vscode.window.showInputBox({
    title: 'Hexpad Prompt Variables',
    prompt: 'Scope (optional)',
    placeHolder: 'e.g., files/components that can be changed'
  });
  if (scope === undefined) {
    return undefined;
  }

  const constraints = await vscode.window.showInputBox({
    title: 'Hexpad Prompt Variables',
    prompt: 'Constraints (optional)',
    placeHolder: 'e.g., no new dependencies; keep patch small'
  });
  if (constraints === undefined) {
    return undefined;
  }

  const validation = await vscode.window.showInputBox({
    title: 'Hexpad Prompt Variables',
    prompt: 'Validation (optional)',
    placeHolder: 'e.g., run tests A + B, verify output C'
  });
  if (validation === undefined) {
    return undefined;
  }

  return { task, scope, constraints, validation };
}

async function insertTemplate(template: PromptTemplate): Promise<void> {
  warnIfUnexpectedDocumentType();
  const rendered = renderTemplate(template.content, {});
  const inserted = await insertTextToActiveEditor(rendered);
  if (!inserted) {
    return;
  }

  void vscode.window.showInformationMessage(`Inserted Hexpad template: ${template.label}`);
}

export function createNewPromptDraftCommand(prefill = false): () => Promise<void> {
  return async () => {
    const templateChoice = await vscode.window.showQuickPick(
      BUILTIN_TEMPLATES.map((template) => ({
        label: template.label,
        description: template.description,
        template
      })),
      {
        title: prefill ? 'Hexpad: New Prompt Draft with Prefill' : 'Hexpad: New Prompt Draft',
        placeHolder: 'Choose a prompt template'
      }
    );

    if (!templateChoice) {
      return;
    }

    const variables = prefill ? await collectTemplateVariables() : {};
    if (!variables) {
      return;
    }
    const content = renderTemplate(templateChoice.template.content, variables);
    const document = await vscode.workspace.openTextDocument({ language: 'markdown', content });
    const editor = await vscode.window.showTextDocument(document);
    const placeholder = /^(?:- )?TBD$/m.exec(content);
    if (placeholder) {
      const end = placeholder.index + placeholder[0].length;
      editor.selection = new vscode.Selection(document.positionAt(end - 'TBD'.length), document.positionAt(end));
      editor.revealRange(editor.selection);
    }
  };
}

export function createDirectInsertCommand(commandId: keyof typeof DIRECT_COMMAND_MAP): () => Promise<void> {
  return async () => {
    const template = getTemplateById(DIRECT_COMMAND_MAP[commandId]);
    if (!template) {
      return;
    }

    await insertTemplate(template);
  };
}

export function createInsertTemplateByIdCommand(): (templateId: TemplateId) => Promise<void> {
  return async (templateId: TemplateId) => {
    const template = getTemplateById(templateId);
    if (!template) {
      void vscode.window.showWarningMessage('Unknown Hexpad template.');
      return;
    }

    await insertTemplate(template);
  };
}
