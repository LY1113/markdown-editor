const { ipcMain, BrowserWindow } = require("electron");

//创建窗口管理类
class WindowManager {
  static setHandles() {
    //最小化当前窗口
    ipcMain.on("appWindow-minimize", (event) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      win?.minimize();
    });

    //最大化当前窗口
    ipcMain.on("appWindow-maximize", (event) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      win?.maximize();
    });

    //执行退出程序
    ipcMain.on("appWindow-close", (event) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      win?.close();
    });
  }
}

//导出窗口管理类
module.exports = WindowManager;
