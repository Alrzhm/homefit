const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("homefitDesktop", {
  platform: process.platform,
  version: "13.2.0",
  checkForUpdates: () => ipcRenderer.invoke("homefit:check-update")
});
