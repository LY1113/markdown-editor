// 外部库
marked.setOptions({
  breaks: true, // 启用换行符转换为 <br>
  gfm: true, // 启用 GitHub 风格的 Markdown
})
// ===== 工具函数 =====


// 防抖函数，延迟函数调用直到wait ms内没有新的调用
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}


// 使用节流函数包装 resize 事件处理器，限制为每50ms执行一次
const throttledResize = throttle((x, y) => {
  StageAPI.resize(x, y);
}, 20);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}

function bootstrap() {
  initWindowControls();
  initDrag();
  initResize();
  initSidebar();
  initMainToolbar();
  initSplitter();
  initExplorerPanel();
}

// ===== 初始化函数分层 =====

// ===== 窗口控制 =====


// ===== 窗口调整大小 =====
function initResize() {
  
}

// ===== 侧边栏切换 =====
function initSidebar() {
  const sidebarBtns = document.querySelectorAll(".sidebar-btn");
  const panels = document.querySelectorAll(".panel");
  const sidebarContent = document.querySelector(".sidebar-content");

  if (!sidebarBtns.length || !panels.length || !sidebarContent) return;

  let activePanelId = null;

  // 切换侧边栏面板显示
  const setActivePanel = (targetId) => {
    activePanelId = targetId;
    const isOpen = Boolean(targetId);
    sidebarContent.classList.toggle("sidebar-content--open", isOpen);

    sidebarBtns.forEach((btn) => {
      const isActive = btn.dataset.id === targetId;
      btn.classList.toggle("sidebar-btn--active", isActive);
    });

    panels.forEach((panel) => {
      const isActive = panel.dataset.id === targetId;
      panel.classList.toggle("panel--active", isActive);
    });
  };

  // 绑定按钮点击事件
  sidebarBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetPanelId = btn.dataset.id;
      setActivePanel(activePanelId === targetPanelId ? null : targetPanelId);
    });
  });

  /*setActivePanel(null);*/
}

// ===== 侧边栏面板 =====
// ===== 文件资源管理器面板 =====
function initExplorerPanel() {
  const explorerPanelBtns = document.querySelectorAll(".explorerPanel-btn");

  /* 渲染文件树 */
  const explorerList = document.querySelector('[data-js="explorer-list"]');
  const renderFileTree = (nodes = []) => {
    if (!explorerList) return;
    explorerList.innerHTML = "";

    const createNode = (node) => {
      const item = document.createElement("div");
      item.className = "explorer-item";
      item.dataset.path = node.path || "";
      item.dataset.isDir = node.isDir ? "1" : "0";

      const toggle = document.createElement("span");
      toggle.className = "explorer-toggle";
      toggle.textContent = node.isDir ? "▸" : "";

      const icon = document.createElement("span");
      icon.className = "explorer-item__icon";
      icon.textContent = node.isDir ? "📁" : "📄";

      const name = document.createElement("span");
      name.className = "explorer-item__name";
      name.textContent = node.name || node.path || "";

      item.append(toggle, icon, name);

      let childrenWrap = null;
      if (node.isDir && node.children?.length) {
        childrenWrap = document.createElement("div");
        childrenWrap.className = "explorer-children";
        childrenWrap.style.display = "none";
        node.children.forEach((child) => {
          const childNode = createNode(child);
          childrenWrap.appendChild(childNode);
        });
        item.appendChild(childrenWrap);
      }

      return item;
    };

    nodes.forEach((n) => explorerList.appendChild(createNode(n)));
  };

  const loadFileTree = async () => {
    if (!explorerList) return;
    explorerList.textContent = "加载中...";
    try {
      const raw = await BackendAPI.openFolder();
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      renderFileTree(Array.isArray(data) ? data : []);
    } catch (err) {
      explorerList.textContent = "加载失败";
      console.error("刷新文件树失败：" + (err.message || err));
    }
  };
  /* 渲染文件树 */

  explorerPanelBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const btnType = btn.dataset.js;
      switch (btnType) {
        case "explorer-openfile": {
          await AppBridge.openFile();
          break;
        }
        case "explorer-newfile": {
          AppBridge.newFile();
          break;
        }
        case "explorer-newfolder": {
          await AppBridge.newFolder();
          break;
        }
        case "explorer-refresh": {
          await loadFileTree();
          break;
        }
      }
    });
  });

  // 交互：折叠/展开目录，点击文件
  if (explorerList) {
    explorerList.addEventListener("click", async (e) => {
      const item = e.target.closest(".explorer-item");
      if (!item || !explorerList.contains(item)) return;
      const isDir = item.dataset.isDir === "1";
      if (isDir) {
        const children = item.querySelector(":scope > .explorer-children");
        const toggle = item.querySelector(":scope > .explorer-toggle");
        if (children) {
          const isHidden = children.style.display === "none";
          children.style.display = isHidden ? "block" : "none";
          if (toggle) toggle.textContent = isHidden ? "▾" : "▸";
        }
      } else {
        const path = item.dataset.path;
        if (path) {
          try {
            if (typeof BackendAPI.openFileWithPath === "function") {
              await BackendAPI.openFileWithPath(path);
            } else if (typeof AppBridge.openFileWithPath === "function") {
              await AppBridge.openFileWithPath(path);
            }
          } catch (err) {
            console.error("打开文件失败：" + (err.message || err));
          }
        }
      }
    });
  }

  // 初次打开面板时加载一次文件树
  loadFileTree();
}

// ===== 主工具栏 =====
function initMainToolbar() {
  const toolbar = document.querySelector('[data-js="main-toolbar"]');
  if (!toolbar) return;
  const toolbarBtns = toolbar.querySelectorAll(".main-toolbar-btn");
  toolbarBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      // 对应的点击事件在下面绑定
      // 获取按钮的 data-js 属性值
      const btnType = btn.dataset.js;
      switch (btnType) {
        case "save-btn": {
          await AppBridge.saveFile();
          break;
        }
        case "undo-btn": {
          BackendAPI.save("undo");
          break;
        }
        case "redo-btn": {
          BackendAPI.save("redo");
          break;
        }
        case "format-btn": {
          BackendAPI.save("format");
          break;
        }
        case "refresh-btn": {
          BackendAPI.save("refreshPreview");
          break;
        }
        default: {
          // 其他按钮不处理
          break;
        }
      }
    });
  });
}

// ===== 编辑区分割线 =====
function initSplitter() {
  const mainWorkspace = document.querySelector(".main-workspace");
  const editorArea = document.querySelector('[data-js="editor-pane"]');
  const splitter = document.querySelector('[data-js="splitter"]');

  if (!splitter || !editorArea || !mainWorkspace) return;

  let dragging = false;

  splitter.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    e.preventDefault();
  });

  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const rect = mainWorkspace.getBoundingClientRect();
    const min = 200;
    const max = rect.width - 200;
    const x = Math.min(Math.max(e.clientX - rect.left, min), max);
    const pct = (x / rect.width) * 100;
    editorArea.style.flex = `0 0 ${pct}%`;
  });

  window.addEventListener("mouseup", () => {
    dragging = false;
  });
}

// ===== 文件资源管理器树 =====
