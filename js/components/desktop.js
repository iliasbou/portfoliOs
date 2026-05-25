import { fetchJSON } from "../services/fetchJSON.js";
import { createDesktopIcon } from "./desktopIcon.js";
import { createDesktopWindow } from "./desktopWindow.js";
import { createStartMenu } from "./startMenu.js";
import { createPageContent } from "../pages/pageRegistry.js";
import { createSystemPageContent } from "../pages/systemPages.js";
import { restartPage, shutdownPage } from "../features/powerActions.js";

export async function createDesktop() {
  const desktop = document.createElement("main");
  desktop.className = "desktop";

  const iconArea = document.createElement("div");
  iconArea.className = "desktop__icons";

  const windowArea = document.createElement("div");
  windowArea.className = "desktop__windows";

  const taskbar = document.createElement("footer");
  taskbar.className = "taskbar";

  const startButton = document.createElement("button");
  startButton.className = "taskbar__start";
  startButton.type = "button";
  startButton.textContent = "Start";
  startButton.setAttribute("aria-label", "Open Start menu");
  startButton.setAttribute("aria-expanded", "false");

  const taskbarApps = document.createElement("div");
  taskbarApps.className = "taskbar__apps";

  const clock = document.createElement("time");
  clock.className = "desktop__clock";
  clock.setAttribute("aria-label", "Current time");

  taskbar.append(startButton, taskbarApps, clock);

  const [icons, startMenuData] = await Promise.all([
    fetchJSON("js/data/desktopIcons.json"),
    fetchJSON("js/data/startMenu.json")
  ]);

  const openWindows = new Map();
  const pendingWindows = new Set();
  let highestZIndex = 10;

  const startMenu = createStartMenu({
    apps: icons,
    menuData: startMenuData,
    onOpenApp(icon) {
      void openAppWindow(icon);
      closeStartMenu();
    },
    onOpenSystemLink(link) {
      void openSystemWindow(link);
      closeStartMenu();
    },
    onPowerAction(action) {
      if (action === "restart") {
        restartPage();
        return;
      }

      if (action === "shutdown") {
        shutdownPage();
      }
    }
  });

  desktop.append(iconArea, windowArea, startMenu.element, taskbar);

  function updateClock() {
    const now = new Date();

    clock.dateTime = now.toISOString();
    clock.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  function syncStartButtonState() {
    const isOpen = startMenu.isOpen();

    startButton.classList.toggle("taskbar__start--active", isOpen);
    startButton.setAttribute("aria-expanded", String(isOpen));
  }

  function closeStartMenu() {
    startMenu.close();
    syncStartButtonState();
  }

  function toggleStartMenu() {
    startMenu.toggle();
    syncStartButtonState();
  }

  startButton.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleStartMenu();
  });

  startMenu.element.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });

  startMenu.element.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  document.addEventListener("pointerdown", (event) => {
    if (!startMenu.isOpen()) {
      return;
    }

    if (!(event.target instanceof Node)) {
      return;
    }

    if (
      startMenu.element.contains(event.target) ||
      startButton.contains(event.target)
    ) {
      return;
    }

    closeStartMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }

    if (!startMenu.isOpen()) {
      return;
    }

    closeStartMenu();
    startButton.focus();
  });

  function focusWindow(windowId) {
    const record = openWindows.get(windowId);

    if (!record) {
      return;
    }

    highestZIndex += 1;

    record.isMinimized = false;
    record.windowElement.classList.remove("desktop-window--minimized");
    record.windowElement.style.zIndex = String(highestZIndex);

    openWindows.forEach((item) => {
      item.windowElement.classList.remove("desktop-window--active");
      item.taskbarButton.classList.remove("taskbar__app--active");
    });

    record.windowElement.classList.add("desktop-window--active");
    record.taskbarButton.classList.add("taskbar__app--active");
    record.taskbarButton.classList.remove("taskbar__app--sleeping");

    const activeElement = document.activeElement;
    const focusIsAlreadyInsideWindow =
      activeElement instanceof HTMLElement &&
      record.windowElement.contains(activeElement);

    if (!focusIsAlreadyInsideWindow) {
      record.windowElement.focus({ preventScroll: true });
    }
  }

  function minimizeWindow(windowId) {
    const record = openWindows.get(windowId);

    if (!record) {
      return;
    }

    record.isMinimized = true;
    record.windowElement.classList.remove("desktop-window--active");
    record.windowElement.classList.add("desktop-window--minimized");
    record.taskbarButton.classList.remove("taskbar__app--active");
    record.taskbarButton.classList.add("taskbar__app--sleeping");

    focusHighestVisibleWindow();
  }

  function focusHighestVisibleWindow() {
    let nextRecord = null;
    let nextZIndex = -1;

    openWindows.forEach((record) => {
      if (record.isMinimized) {
        return;
      }

      const zIndex = Number(record.windowElement.style.zIndex || 0);

      if (zIndex > nextZIndex) {
        nextZIndex = zIndex;
        nextRecord = record;
      }
    });

    if (nextRecord) {
      focusWindow(nextRecord.id);
    }
  }

  function closeWindow(windowId) {
    const record = openWindows.get(windowId);

    if (!record) {
      return;
    }

    record.windowElement.remove();
    record.taskbarButton.remove();
    openWindows.delete(windowId);

    focusHighestVisibleWindow();
  }

  function createManagedWindow({ id, title, content }) {
    const existingWindow = openWindows.get(id);

    if (existingWindow) {
      focusWindow(id);
      return existingWindow.windowElement;
    }

    const taskbarButton = document.createElement("button");
    taskbarButton.className = "taskbar__app";
    taskbarButton.type = "button";
    taskbarButton.textContent = title;
    taskbarButton.setAttribute("aria-label", `Show or minimize ${title}`);

    const windowElement = createDesktopWindow({
      id,
      title,
      content,
      onClose: closeWindow,
      onFocus: focusWindow,
      onMinimize: minimizeWindow
    });

    taskbarButton.addEventListener("click", () => {
      const record = openWindows.get(id);

      if (!record) {
        return;
      }

      const isActive = record.windowElement.classList.contains(
        "desktop-window--active"
      );

      if (isActive && !record.isMinimized) {
        minimizeWindow(id);
        return;
      }

      focusWindow(id);
    });

    openWindows.set(id, {
      id,
      windowElement,
      taskbarButton,
      isMinimized: false
    });

    windowArea.append(windowElement);
    taskbarApps.append(taskbarButton);

    focusWindow(id);

    const firstInput = windowElement.querySelector("input, textarea, select");

    if (firstInput instanceof HTMLElement) {
      requestAnimationFrame(() => {
        firstInput.focus();
      });
    }

    return windowElement;
  }

  async function openAppWindow(icon) {
    if (pendingWindows.has(icon.id)) {
      return;
    }

    const existingWindow = openWindows.get(icon.id);

    if (existingWindow) {
      focusWindow(icon.id);
      return;
    }

    pendingWindows.add(icon.id);

    try {
      const content = await createPageContent(icon.id);

      createManagedWindow({
        id: icon.id,
        title: icon.label,
        content
      });
    } catch (error) {
      createManagedWindow({
        id: icon.id,
        title: `${icon.label} Error`,
        content: createWindowErrorContent(error)
      });
    } finally {
      pendingWindows.delete(icon.id);
    }
  }

  async function openSystemWindow(link) {
    const windowId = `system-${link.id}`;

    if (pendingWindows.has(windowId)) {
      return;
    }

    const existingWindow = openWindows.get(windowId);

    if (existingWindow) {
      focusWindow(windowId);
      return;
    }

    pendingWindows.add(windowId);

    try {
      const content = await createSystemPageContent(link.id);

      createManagedWindow({
        id: windowId,
        title: link.label,
        content
      });
    } catch (error) {
      createManagedWindow({
        id: windowId,
        title: `${link.label} Error`,
        content: createWindowErrorContent(error)
      });
    } finally {
      pendingWindows.delete(windowId);
    }
  }

  icons.forEach((icon) => {
    const iconButton = createDesktopIcon({
      icon,
      onOpen: () => {
        void openAppWindow(icon);
      }
    });

    iconArea.append(iconButton);
  });

  return desktop;
}

function createWindowErrorContent(error) {
  const page = document.createElement("section");
  page.className = "window-page";

  const title = document.createElement("h2");
  title.className = "window-page-title";
  title.textContent = "Application failed to load";

  const message = document.createElement("p");
  message.className = "window-page-text";
  message.textContent = error instanceof Error
    ? error.message
    : "Unknown application error.";

  page.append(title, message);

  return page;
}
