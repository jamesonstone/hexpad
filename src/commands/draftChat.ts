import * as vscode from 'vscode';

const CHAT_VIEW = 'workbench.panel.chat.view.copilot.focus';
const OPEN_CHAT = 'workbench.action.chat.open';
const ATTACH_FILE = 'workbench.action.chat.attachFile';

export async function openDraftChat(editor: vscode.TextEditor): Promise<void> {
  if (vscode.workspace.getConfiguration('chat').get<boolean>('disableAIFeatures')) {
    return;
  }

  const commands = await vscode.commands.getCommands(true);
  const open = commands.includes(CHAT_VIEW) ? CHAT_VIEW : OPEN_CHAT;
  if (!commands.includes(open) || vscode.window.activeTextEditor !== editor) {
    return;
  }

  try {
    await vscode.commands.executeCommand(open);
    if (commands.includes(ATTACH_FILE) && vscode.window.activeTextEditor === editor) {
      await vscode.commands.executeCommand(ATTACH_FILE, editor.document.uri);
    }
  } catch {
    // Chat can be unavailable in this VS Code build or disabled by the user's account.
  } finally {
    if (vscode.window.activeTextEditor === editor) {
      await vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup');
    }
  }
}
