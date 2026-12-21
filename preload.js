const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("homefit", {
  platform: process.platform,
  version: "13.6.2"
});
