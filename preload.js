const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('electronAPI',{
    /*===== 窗口控制相关API =====*/
    appWindow:{
        minimize:()=>{
            ipcRenderer.send('appWindow-minimize');
        },
        maximize:()=>{
            ipcRenderer.send('appWindow-maximize');
        },
        close:()=>{
            ipcRenderer.send('appWindow-close');
        }
    },
    /* 定义其他API */
})