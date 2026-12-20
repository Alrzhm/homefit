const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("homefitDesktop", {
  platform: process.platform,
  version: "13.3.0",
  checkForUpdates: () => ipcRenderer.invoke("homefit:check-update")
});
