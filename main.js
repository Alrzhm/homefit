const { app, BrowserWindow, shell, ipcMain } = require("electron");
const path = require("path");
let autoUpdater = null;
try { ({ autoUpdater } = require("electron-updater")); } catch (e) {}

let mainWin = null;

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    icon: path.join(__dirname, "build", "icon.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWin.loadFile(path.join(__dirname, "src", "index.html")).catch((err) => {
    console.error("Failed to load index.html:", err);
  });

  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });
}

if (autoUpdater) {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on("update-available", (info) => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send("update-event", { type: "available", version: info.version });
    }
  });
  autoUpdater.on("download-progress", (p) => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send("update-event", { type: "progress", percent: p.percent || 0 });
    }
  });
  autoUpdater.on("update-downloaded", (info) => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send("update-event", { type: "downloaded", version: info.version });
    }
  });
  autoUpdater.on("error", (err) => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send("update-event", { type: "error", message: err && err.message ? err.message : "Update error" });
    }
  });

  ipcMain.handle("upd-check", async () => {
    try {
      const res = await autoUpdater.checkForUpdates();
      if (res && res.updateInfo && res.updateInfo.version && res.updateInfo.version !== app.getVersion()) {
        return { available: true, version: res.updateInfo.version };
      }
      return { available: false };
    } catch (e) {
      return { error: e && e.message ? e.message : "Update check failed" };
    }
  });
  ipcMain.handle("upd-download", async () => {
    await autoUpdater.downloadUpdate();
    return true;
  });
  ipcMain.handle("upd-install", () => {
    autoUpdater.quitAndInstall(false, true);
  });
}

app.whenReady().then(() => {
  createWindow();
  setInterval(() => {
    if (autoUpdater) autoUpdater.checkForUpdates().catch(() => {});
  }, 60 * 60 * 1000);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
