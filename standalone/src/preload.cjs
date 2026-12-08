const { contextBridge, ipcRenderer } = require('electron');

function listen(channel, receive) {
  const callback = (_, value) => receive(value);
  ipcRenderer.on(channel, callback);
}

contextBridge.exposeInMainWorld('hexpad', {
  status: () => ipcRenderer.invoke('copilot:status'),
  onStatus: receive => listen('copilot:status', receive),
  complete: request => ipcRenderer.invoke('copilot:complete', request),
  cancelCompletion: () => ipcRenderer.send('copilot:cancelCompletion'),
  accept: command => ipcRenderer.invoke('copilot:accept', command),
  signIn: () => ipcRenderer.invoke('copilot:signIn'),
  chat: request => ipcRenderer.invoke('copilot:chat', request),
  onChat: receive => listen('copilot:chatChunk', receive),
  cancelChat: () => ipcRenderer.invoke('copilot:cancelChat')
});
