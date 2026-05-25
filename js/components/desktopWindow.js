export function createDesktopWindow({
  id,
  title,
  content,
  onClose,
  onFocus,
  onMinimize
}) {
  const windowElement = document.createElement("section");
  windowElement.className = "desktop-window";
  windowElement.dataset.windowId = id;
  windowElement.tabIndex = -1;

  const titlebar = document.createElement("header");
  titlebar.className = "desktop-window__titlebar";

  const titleText = document.createElement("h2");
  titleText.className = "desktop-window__title";
  titleText.textContent = title;

  const controls = document.createElement("div");
  controls.className = "desktop-window__controls";

  const minimizeButton = document.createElement("button");
  minimizeButton.className = "desktop-window__control desktop-window__minimize";
  minimizeButton.type = "button";
  minimizeButton.textContent = "–";
  minimizeButton.setAttribute("aria-label", `Minimize ${title}`);

  const maximizeButton = document.createElement("button");
  maximizeButton.className = "desktop-window__control desktop-window__maximize";
  maximizeButton.type = "button";
  maximizeButton.textContent = "□";
  maximizeButton.setAttribute("aria-label", `Maximize ${title}`);

  const closeButton = document.createElement("button");
  closeButton.className = "desktop-window__control desktop-window__close";
  closeButton.type = "button";
  closeButton.textContent = "×";
  closeButton.setAttribute("aria-label", `Close ${title}`);

  controls.append(minimizeButton, maximizeButton, closeButton);

  const body = document.createElement("div");
  body.className = "desktop-window__body";
  body.append(content);

  titlebar.append(titleText, controls);
  windowElement.append(titlebar, body);

  const dragState = {
    isDragging: false,
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
    previousUserSelect: ""
  };

  const normalState = {
    left: "",
    top: "",
    width: "",
    height: ""
  };

  requestAnimationFrame(() => {
    centerWindow();
  });

  function centerWindow() {
    const desktop = windowElement.closest(".desktop");

    if (!desktop || windowElement.classList.contains("desktop-window--maximized")) {
      return;
    }

    const desktopRect = desktop.getBoundingClientRect();
    const taskbar = desktop.querySelector(".taskbar");
    const taskbarHeight = taskbar ? taskbar.getBoundingClientRect().height : 0;

    const availableHeight = desktopRect.height - taskbarHeight;
    const windowWidth = windowElement.offsetWidth;
    const windowHeight = windowElement.offsetHeight;

    const left = Math.max(10, (desktopRect.width - windowWidth) / 2);
    const top = Math.max(10, (availableHeight - windowHeight) / 2);

    windowElement.style.left = `${left}px`;
    windowElement.style.top = `${top}px`;
  }

  function getDragBounds() {
    const desktop = windowElement.closest(".desktop");
    const container = desktop || document.documentElement;
    const containerRect = container.getBoundingClientRect();

    const taskbar = desktop?.querySelector(".taskbar");
    const taskbarHeight = taskbar ? taskbar.getBoundingClientRect().height : 0;

    const maxLeft = Math.max(0, containerRect.width - windowElement.offsetWidth);
    const maxTop = Math.max(
      0,
      containerRect.height - taskbarHeight - windowElement.offsetHeight
    );

    return {
      containerRect,
      maxLeft,
      maxTop
    };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function startDrag(event) {
    if (event.button !== 0) {
      return;
    }

    if (event.target instanceof Element && event.target.closest(".desktop-window__controls")) {
      return;
    }

    if (windowElement.classList.contains("desktop-window--maximized")) {
      return;
    }

    onFocus(id);

    const windowRect = windowElement.getBoundingClientRect();

    dragState.isDragging = true;
    dragState.pointerId = event.pointerId;
    dragState.offsetX = event.clientX - windowRect.left;
    dragState.offsetY = event.clientY - windowRect.top;
    dragState.previousUserSelect = document.body.style.userSelect;

    document.body.style.userSelect = "none";
    titlebar.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!dragState.isDragging || event.pointerId !== dragState.pointerId) {
      return;
    }

    const { containerRect, maxLeft, maxTop } = getDragBounds();

    const nextLeft = event.clientX - containerRect.left - dragState.offsetX;
    const nextTop = event.clientY - containerRect.top - dragState.offsetY;

    windowElement.style.left = `${clamp(nextLeft, 0, maxLeft)}px`;
    windowElement.style.top = `${clamp(nextTop, 0, maxTop)}px`;
  }

  function endDrag(event) {
    if (!dragState.isDragging || event.pointerId !== dragState.pointerId) {
      return;
    }

    dragState.isDragging = false;
    dragState.pointerId = null;

    document.body.style.userSelect = dragState.previousUserSelect;

    if (titlebar.hasPointerCapture(event.pointerId)) {
      titlebar.releasePointerCapture(event.pointerId);
    }
  }

  function toggleMaximize() {
    onFocus(id);

    const isMaximized = windowElement.classList.contains("desktop-window--maximized");

    if (isMaximized) {
      windowElement.classList.remove("desktop-window--maximized");

      windowElement.style.left = normalState.left;
      windowElement.style.top = normalState.top;
      windowElement.style.width = normalState.width;
      windowElement.style.height = normalState.height;

      maximizeButton.textContent = "□";
      maximizeButton.setAttribute("aria-label", `Maximize ${title}`);
      return;
    }

    normalState.left = windowElement.style.left;
    normalState.top = windowElement.style.top;
    normalState.width = windowElement.style.width;
    normalState.height = windowElement.style.height;

    windowElement.classList.add("desktop-window--maximized");

    maximizeButton.textContent = "❐";
    maximizeButton.setAttribute("aria-label", `Restore ${title}`);
  }

  titlebar.addEventListener("pointerdown", startDrag);
  titlebar.addEventListener("pointermove", moveDrag);
  titlebar.addEventListener("pointerup", endDrag);
  titlebar.addEventListener("pointercancel", endDrag);

  titlebar.addEventListener("dblclick", (event) => {
    if (event.target instanceof Element && event.target.closest(".desktop-window__controls")) {
      return;
    }

    toggleMaximize();
  });

  windowElement.addEventListener("pointerdown", () => {
    onFocus(id);
  });

  windowElement.addEventListener("focusin", () => {
    onFocus(id);
  });

  minimizeButton.addEventListener("click", () => {
    onMinimize(id);
  });

  maximizeButton.addEventListener("click", toggleMaximize);

  closeButton.addEventListener("click", () => {
    onClose(id);
  });

  return windowElement;
}