const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("homefitDesktop", {
  platform: process.platform,
  version: "13.0.0"
});
