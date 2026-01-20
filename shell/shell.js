const { app } = require("electron");

//1.定义要插入的HTML代码
const SHELL_HTML = `
    <!--设置边界调整区域-->
    <div class="resize-handle resize-handle--top"></div>
    <div class="resize-handle resize-handle--bottom"></div>
    <div class="resize-handle resize-handle--left"></div>
    <div class="resize-handle resize-handle--right"></div>
    <div class="resize-handle resize-handle--top-left"></div>
    <div class="resize-handle resize-handle--top-right"></div>
    <div class="resize-handle resize-handle--bottom-left"></div>
    <div class="resize-handle resize-handle--bottom-right"></div>
    <div title="顶部控制栏" class="app-bar">
      <div class="app-title">LiYao's Markdown Editor</div>
      <div class="window-controls">
        <button title="最小化" class="window-btn window-btn--minimize" data-shell="minimize">
          <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M8 3v3a2 2 0 0 1-2 2H3" />
            <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
            <path d="M3 16h3a2 2 0 0 1 2 2v3" />
            <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
          </svg>
        </button>
        <button title="最大化" class="window-btn window-btn--maximize" data-shell="maximize">
          <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M8 3H5a2 2 0 0 0-2 2v3" />
            <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
            <path d="M3 16v3a2 2 0 0 0 2 2h3" />
            <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
          </svg>
        </button>
        <button title="关闭" class="window-btn window-btn--close" data-shell="close">
          <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
          </svg>
        </button>
      </div>
    </div>
`;
//2.插入HTML代码到body的开头
document.body.insertAdjacentHTML("afterbegin", SHELL_HTML);

//3.等待DOM加载完成后，添加事件监听器
addEventListener("DOMContentLoaded", () => {
  Btn();
  Resize();
});

function Btn() {
  const { appWindow } = window.electronAPI;

  const minimizeBtn = document.querySelector('[data-shell="minimize"]');
  const maximizeBtn = document.querySelector('[data-shell="maximize"]');
  const closeBtn = document.querySelector('[data-shell="close"]');

  minimizeBtn?.addEventListener("click", () => {
    appWindow.minimize();
  });
  maximizeBtn?.addEventListener("click", () => {
    appWindow.maximize();
  });
  closeBtn?.addEventListener("click", () => {
    appWindow.close();
  });
}

function Resize() {
  const { appWindow } = window.electronAPI;

  const handles = document.querySelectorAll(".resize-handle");
  if (!handles.length) return;

  let isResizing = false;

  handles.forEach((handle) => {
    // 从 class 中提取方向，例如 "resize-handle--bottom-right" → "bottom-right"
    const dir = handle.className.split("resize-handle--")[1];
    
    handle.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      isResizing = true;
      appWindow.startResize(dir);
      e.preventDefault();
    });
  });

  window.addEventListener("mousemove", (e) => {
    if (!isResizing) return;
    throttledResize(e.screenX, e.screenY);
  });

  window.addEventListener("mouseup", () => {
    if (!isResizing) return;
    isResizing = false;
    appWindow.endResize();
  });

  // 节流函数，限制函数调用频率：确保func在delay ms内只执行一次
  function throttle(func, delay) {
    let lastCall = 0;
    return function (...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func.apply(this, args);
      }
    };
  }
}