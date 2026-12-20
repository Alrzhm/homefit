const { autoUpdater } = require("electron-updater");
const { dialog } = require("electron");

function initUpdater(win) {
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

  autoUpdater.on("error", () => {});
  autoUpdater.checkForUpdates().catch(() => {});
}

module.exports = { initUpdater };
