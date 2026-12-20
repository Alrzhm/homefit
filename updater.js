const { autoUpdater } = require("electron-updater");
const { app, dialog } = require("electron");

let wired = false;

function wireEvents(win) {
  if (wired) return;
  wired = true;
  autoUpdater.autoDownload = false;

  autoUpdater.on("update-available", (info) => {
    dialog.showMessageBox(win, {
      type: "info",
      title: "HomeFit Update",
      message: `نسخه جدید v${info.version} آماده است. دانلود شود؟`,
      buttons: ["دانلود", "بعداً"]
    }).then((r) => {
      if (r.response === 0) autoUpdater.downloadUpdate();
    });
  });

  autoUpdater.on("update-not-available", () => {
    dialog.showMessageBox(win, {
      type: "info",
      title: "HomeFit Update",
      message: "برنامه به‌روز است."
    });
  });

  autoUpdater.on("update-downloaded", () => {
    dialog.showMessageBox(win, {
      type: "info",
      title: "HomeFit Update",
      message: "آپدیت دانلود شد. برنامه مجدداً راه‌اندازی شود؟",
      buttons: ["نصب و ری‌استارت", "بعداً"]
    }).then((r) => {
      if (r.response === 0) autoUpdater.quitAndInstall();
    });
  });

  autoUpdater.on("error", (err) => {
    dialog.showMessageBox(win, {
      type: "warning",
      title: "HomeFit Update",
      message: `خطا در بررسی آپدیت: ${err && err.message ? err.message : "نامشخص"}`
    });
  });
}

function initUpdater(win) {
  if (!app.isPackaged) return;
  wireEvents(win);
  autoUpdater.checkForUpdates().catch(() => {});
}

async function manualCheckUpdate(win) {
  if (!app.isPackaged) {
    return { ok: false, reason: "dev-mode", message: "در حالت توسعه (npm start) آپدیتور غیرفعال است؛ در نسخه نصبی کار می‌کند." };
  }
  wireEvents(win);
  try {
    const res = await autoUpdater.checkForUpdates();
    return { ok: true, version: res && res.updateInfo ? res.updateInfo.version : null };
  } catch (e) {
    return { ok: false, reason: "error", message: e.message };
  }
}

module.exports = { initUpdater, manualCheckUpdate };
