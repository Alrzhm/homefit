const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("homefit", {
  platform: process.platform,
  version: "13.6.3",
  checkForUpdates: () => ipcRenderer.invoke("upd-check"),
  downloadUpdate: () => ipcRenderer.invoke("upd-download"),
  installUpdate: () => ipcRenderer.invoke("upd-install"),
  onUpdateEvent: (cb) => {
    ipcRenderer.on("update-event", (_e, data) => cb(data));
  }
});
