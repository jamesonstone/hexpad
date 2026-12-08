const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { startCompletions, startChat } = require('./copilot.cjs');

app.setName('HexPad Standalone');
let win;
let cwd;
let inline;
let chat;
let initialization;
let shuttingDown = false;

async function openDeviceLogin(raw) {
  try {
    const url = new URL(raw);
    if (url.origin !== 'https://github.com' || url.pathname !== '/login/device') return false;
    await shell.openExternal(url.href);
    return true;
  } catch {
    return false;
  }
}

function handle(channel, action) {
  ipcMain.handle(channel, (event, args) => {
    if (event.sender !== win?.webContents || event.senderFrame !== event.sender.mainFrame) return;
    return action(args);
  });
}

app.whenReady().then(async () => {
  cwd = await mkdtemp(join(tmpdir(), 'hexpad-session-'));
  chat = startChat(cwd);
  win = new BrowserWindow({
    title: 'HexPad Standalone',
    width: 1180,
    height: 790,
    minWidth: 730,
    minHeight: 460,
    backgroundColor: '#f7f7f2',
    webPreferences: { preload: join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  initialization = startCompletions({
    cwd,
    openDeviceLogin,
    onStatus: status => {
      if (!win.isDestroyed()) win.webContents.send('copilot:status', status);
    }
  }).then(client => inline = client);
  initialization.catch(() => {});

  handle('copilot:status', async () => (await initialization).status());
  handle('copilot:complete', async request => {
    if (typeof request?.text !== 'string' || request.text.length > 80000) return [];
    return (await initialization).complete(request);
  });
  handle('copilot:accept', async command => (await initialization).accept(command));
  ipcMain.on('copilot:cancelCompletion', event => {
    if (event.sender === win?.webContents) inline?.cancel();
  });
  handle('copilot:signIn', async () => (await initialization).signIn(async code => {
    const { response } = await dialog.showMessageBox(win, {
      type: 'info',
      title: 'Sign in to GitHub Copilot',
      message: 'Enter this code on GitHub',
      detail: code,
      buttons: ['Open GitHub', 'Cancel'],
      cancelId: 1
    });
    return response === 0;
  }));
  handle('copilot:chat', request => {
    if (typeof request?.question !== 'string' || !request.question.trim() || request.question.length > 4000 ||
        typeof request.draft !== 'string' || request.draft.length > 80000) {
      throw new Error('Use a shorter draft or chat question.');
    }
    return chat.send(request, chunk => {
      if (!win.isDestroyed()) win.webContents.send('copilot:chatChunk', chunk);
    });
  });
  handle('copilot:cancelChat', () => chat.cancel());
  await win.loadFile(join(__dirname, 'index.html'));
}).catch(error => {
  dialog.showErrorBox('HexPad could not start', error.message);
  app.quit();
});

app.on('window-all-closed', () => app.quit());
app.on('before-quit', event => {
  if (shuttingDown) return;
  shuttingDown = true;
  event.preventDefault();
  inline?.stop();
  chat?.stop();
  if (cwd) rm(cwd, { recursive: true, force: true }).finally(() => app.quit());
  else app.quit();
});
