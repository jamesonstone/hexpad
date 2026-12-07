import * as vscode from 'vscode';
import { ensurePreferredDocumentType, insertTextToActiveEditor } from './editorInsert';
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

async function insertTemplate(template: PromptTemplate, variables?: TemplateVariables): Promise<void> {
  const rendered = renderTemplate(template.content, variables ?? {});
  const inserted = await insertTextToActiveEditor(rendered);
  if (!inserted) {
    return;
  }

  void vscode.window.showInformationMessage(`Inserted Hexpad template: ${template.label}`);
}

export function createNewPromptDraftCommand(): () => Promise<void> {
  return async () => {
    await ensurePreferredDocumentType();

    const templateChoice = await vscode.window.showQuickPick(
      BUILTIN_TEMPLATES.map((template) => ({
        label: template.label,
        description: template.description,
        templateId: template.id
      })),
      {
        title: 'Hexpad: New Prompt Draft',
        placeHolder: 'Choose a prompt template'
      }
    );

    if (!templateChoice) {
      return;
    }

    const template = getTemplateById(templateChoice.templateId);
    if (!template) {
      return;
    }

    const variables = await collectTemplateVariables();
    if (!variables) {
      return;
    }
    await insertTemplate(template, variables);
  };
}

export function createDirectInsertCommand(commandId: keyof typeof DIRECT_COMMAND_MAP): () => Promise<void> {
  return async () => {
    await ensurePreferredDocumentType();
    const template = getTemplateById(DIRECT_COMMAND_MAP[commandId]);
    if (!template) {
      return;
    }

    await insertTemplate(template);
  };
}

export function createInsertTemplateByIdCommand(): (templateId: TemplateId) => Promise<void> {
  return async (templateId: TemplateId) => {
    await ensurePreferredDocumentType();
    const template = getTemplateById(templateId);
    if (!template) {
      void vscode.window.showWarningMessage('Unknown Hexpad template.');
      return;
    }

    await insertTemplate(template);
  };
}
