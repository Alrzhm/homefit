const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { initUpdater, manualCheckUpdate } = require("./updater");

let mainWin = null;

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1280,
    height: 840,
    icon: path.join(__dirname, "build", "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWin.loadFile(path.join(__dirname, "src", "index.html"));
  initUpdater(mainWin);
}

ipcMain.handle("homefit:check-update", async () => {
  if (!mainWin) return { ok: false, reason: "no-window" };
  return manualCheckUpdate(mainWin);
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
