const { app, BrowserWindow } = require("electron");
const path = require("path");

//引入自定义模块
const WindowManager = require("./windowManager");

let mainWindow;

function createWindow(){
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 1000,
    //关闭原生按钮
    //frame: false,
    webPreferences: {
      //启动预加载脚本
      preload: path.join(__dirname, "../preload.js"),
      //启用上下文隔离
      contextIsolation: true,
    },
  });
  mainWindow.loadFile("app.html");
  mainWindow.webContents.openDevTools();
}

// 当Electron完成初始化并准备创建浏览器窗口时调用此方法
app.whenReady().then(() => {
  createWindow();
  WindowManager.setHandles();

  // 在 macOS 上，当点击 dock 图标并且没有其他窗口打开时，重新创建一个窗口
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
      WindowManager.setHandles();
    }
  });
});

// 当所有窗口关闭时退出应用程序，除非是在 macOS 上
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
