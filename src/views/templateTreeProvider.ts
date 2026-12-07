import * as vscode from 'vscode';
import { BUILTIN_TEMPLATES } from '../templates/builtinTemplates';
import { TemplateId } from '../types/templates';

class TemplateTreeItem extends vscode.TreeItem {
  constructor(label: string, description: string, templateId: TemplateId) {
    super(label, vscode.TreeItemCollapsibleState.None);
    this.description = description;
    this.tooltip = description;
    this.command = {
      command: 'hexpad.insertTemplateFromView',
      title: 'Insert Template',
      arguments: [templateId]
    };
  }
}

export class TemplateTreeProvider implements vscode.TreeDataProvider<TemplateTreeItem> {
  getTreeItem(element: TemplateTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(): vscode.ProviderResult<TemplateTreeItem[]> {
    return BUILTIN_TEMPLATES.map((template) => new TemplateTreeItem(template.label, template.description, template.id));
  }
}
