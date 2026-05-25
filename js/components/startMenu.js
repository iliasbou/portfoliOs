export function createStartMenu({
  apps,
  menuData,
  onOpenApp,
  onOpenSystemLink,
  onPowerAction
}) {
  if (!Array.isArray(apps)) {
    throw new Error("createStartMenu expected apps to be an array.");
  }

  if (!menuData || typeof menuData !== "object") {
    throw new Error("createStartMenu expected menuData to be an object.");
  }

  if (typeof onOpenApp !== "function") {
    throw new Error("createStartMenu expected onOpenApp to be a function.");
  }

  if (typeof onOpenSystemLink !== "function") {
    throw new Error("createStartMenu expected onOpenSystemLink to be a function.");
  }

  if (typeof onPowerAction !== "function") {
    throw new Error("createStartMenu expected onPowerAction to be a function.");
  }

  

  const menu = document.createElement("section");
  menu.className = "start-menu";
  menu.setAttribute("aria-label", "Start menu");
  menu.setAttribute("aria-hidden", "true");

  const leftPanel = document.createElement("div");
  leftPanel.className = "start-menu__left";

  const header = document.createElement("div");
  header.className = "start-menu__header";

  const avatar = document.createElement("div");
  avatar.className = "start-menu__avatar";
  avatar.textContent = menuData.identity.avatar;

  const identity = document.createElement("div");
  identity.className = "start-menu__identity";

  const username = document.createElement("strong");
  username.className = "start-menu__username";
  username.textContent = menuData.identity.username;

  const subtitle = document.createElement("span");
  subtitle.className = "start-menu__subtitle";
  subtitle.textContent = menuData.identity.subtitle;

  identity.append(username, subtitle);
  header.append(avatar, identity);

  const search = document.createElement("input");
  search.className = "start-menu__search";
  search.type = "search";
  search.placeholder = menuData.search.placeholder;
  search.setAttribute("aria-label", menuData.search.ariaLabel);

  const appList = document.createElement("div");
  appList.className = "start-menu__apps";
  appList.setAttribute("role", "list");

  const emptyState = document.createElement("p");
  emptyState.className = "start-menu__empty";
  emptyState.textContent = menuData.search.emptyText;
  emptyState.hidden = true;

  const appButtons = apps.map((app) => {
    const button = document.createElement("button");
    button.className = "start-menu__app";
    button.type = "button";
    button.dataset.appId = app.id;
    button.setAttribute("role", "listitem");

    const icon = document.createElement("span");
    icon.className = "start-menu__app-icon";
    icon.textContent = app.symbol ?? "□";

    const text = document.createElement("span");
    text.className = "start-menu__app-text";

    const label = document.createElement("strong");
    label.className = "start-menu__app-label";
    label.textContent = app.label;

    const description = document.createElement("span");
    description.className = "start-menu__app-description";
    description.textContent = getAppDescription(app);

    text.append(label, description);
    button.append(icon, text);

    button.addEventListener("click", () => {
      onOpenApp(app);
    });

    appList.append(button);

    return {
      button,
      searchableText: [app.id, app.label, getAppDescription(app)]
        .join(" ")
        .toLowerCase()
    };
  });

  leftPanel.append(header, search, appList, emptyState);

  const rightPanel = document.createElement("aside");
  rightPanel.className = "start-menu__right";
  rightPanel.setAttribute("aria-label", "System links");

  menuData.systemLinks.forEach((link) => {
    const item = document.createElement("button");
    item.className = "start-menu__system-link";
    item.type = "button";
    item.textContent = link.label;

    item.addEventListener("click", () => {
      onOpenSystemLink(link);
    });

    rightPanel.append(item);
  });

  const separator = document.createElement("div");
  separator.className = "start-menu__separator";

  const powerControls = document.createElement("div");
  powerControls.className = "start-menu__power-controls";

  const restartButton = document.createElement("button");
  restartButton.className = "start-menu__power start-menu__power--restart";
  restartButton.type = "button";
  restartButton.textContent = menuData.power.restartLabel;
  restartButton.setAttribute("aria-label", menuData.power.restartAriaLabel);

  const shutdownButton = document.createElement("button");
  shutdownButton.className = "start-menu__power start-menu__power--shutdown";
  shutdownButton.type = "button";
  shutdownButton.textContent = menuData.power.shutdownLabel;
  shutdownButton.setAttribute("aria-label", menuData.power.shutdownAriaLabel);

  restartButton.addEventListener("click", () => {
    close();
    onPowerAction("restart");
  });

  shutdownButton.addEventListener("click", () => {
    close();
    onPowerAction("shutdown");
  });

  powerControls.append(restartButton, shutdownButton);
  rightPanel.append(separator, powerControls);
  menu.append(leftPanel, rightPanel);

  function filterApps() {
    const query = search.value.trim().toLowerCase();
    let visibleCount = 0;

    appButtons.forEach(({ button, searchableText }) => {
      const isVisible = searchableText.includes(query);
      button.style.display = isVisible ? "" : "none";

      if (isVisible) {
        visibleCount += 1;
      }
    });

    emptyState.hidden = visibleCount !== 0;
  }

  function open() {
    menu.classList.add("start-menu--open");
    menu.setAttribute("aria-hidden", "false");

    requestAnimationFrame(() => {
      search.focus();
    });
  }

  function close() {
    menu.classList.remove("start-menu--open");
    menu.setAttribute("aria-hidden", "true");
    search.value = "";
    filterApps();
  }

  function toggle() {
    if (menu.classList.contains("start-menu--open")) {
      close();
      return;
    }

    open();
  }

  function isOpen() {
    return menu.classList.contains("start-menu--open");
  }

  search.addEventListener("input", filterApps);
  filterApps();

  return {
    element: menu,
    open,
    close,
    toggle,
    isOpen
  };
}

function getAppDescription(app) {
  if (typeof app.description === "string" && app.description.trim() !== "") {
    return app.description;
  }

  return "Portfolio application";
}