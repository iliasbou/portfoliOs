import { fetchJSON } from "../services/fetchJSON.js";
import { getWallpaperCssValue } from "../services/urlPaths.js";
import {
  saveWallpaper,
  getSavedWallpaperId
} from "../services/wallpaperStorage.js";

function markActiveWallpaper(buttons, activeWallpaperId) {
  buttons.forEach((button) => {
    const isActive = button.dataset.wallpaperId === activeWallpaperId;

    button.classList.toggle("wallpaper-option--active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function applyWallpaperPreviewStyles(preview, wallpaper) {
  preview.style.background = getWallpaperCssValue(wallpaper);

  if (wallpaper.type === "image") {
    preview.style.backgroundSize = wallpaper.size || "cover";
    preview.style.backgroundPosition = wallpaper.position || "center";
    preview.style.backgroundRepeat = wallpaper.repeat || "no-repeat";
    return;
  }

  preview.style.backgroundSize = "";
  preview.style.backgroundPosition = "";
  preview.style.backgroundRepeat = "";
}

export async function createWallpapersPage() {
  const wallpapers = await fetchJSON("js/data/wallpapers.json");
  const savedWallpaperId = getSavedWallpaperId();

  const page = document.createElement("section");
  page.className = "wallpapers-page window-page";

  const heading = document.createElement("h2");
  heading.className = "window-page-title";
  heading.textContent = "Wallpapers";

  const intro = document.createElement("p");
  intro.className = "window-page-text";
  intro.textContent =
    "Choose a desktop wallpaper. Your selected wallpaper is saved in this browser.";

  const grid = document.createElement("div");
  grid.className = "wallpaper-grid";

  const wallpaperButtons = [];

  wallpapers.forEach((wallpaper) => {
    const button = document.createElement("button");
    button.className = "wallpaper-option";
    button.type = "button";
    button.dataset.wallpaperId = wallpaper.id;
    button.setAttribute("aria-pressed", "false");

    const preview = document.createElement("span");
    preview.className = "wallpaper-option__preview";
    applyWallpaperPreviewStyles(preview, wallpaper);

    const name = document.createElement("span");
    name.className = "wallpaper-option__name";
    name.textContent = wallpaper.name;

    button.append(preview, name);

    button.addEventListener("click", () => {
      saveWallpaper(wallpaper);
      markActiveWallpaper(wallpaperButtons, wallpaper.id);
    });

    wallpaperButtons.push(button);
    grid.append(button);
  });

  page.append(heading, intro, grid);

  if (savedWallpaperId) {
    markActiveWallpaper(wallpaperButtons, savedWallpaperId);
  }

  return page;
}
