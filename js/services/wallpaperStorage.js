import { getWallpaperCssValue } from "./urlPaths.js";

const WALLPAPER_ID_KEY = "eliasPortfolio.wallpaper.id";
const WALLPAPER_PAYLOAD_KEY = "eliasPortfolio.wallpaper.payload";
const LEGACY_WALLPAPER_ID_KEY = "projectzach.wallpaper.id";
const LEGACY_WALLPAPER_VALUE_KEY = "projectzach.wallpaper.value";

export function saveWallpaper(wallpaper) {
  validateWallpaper(wallpaper);

  const payload = {
    id: wallpaper.id,
    type: wallpaper.type ?? "image",
    value: wallpaper.value
  };

  localStorage.setItem(WALLPAPER_ID_KEY, payload.id);
  localStorage.setItem(WALLPAPER_PAYLOAD_KEY, JSON.stringify(payload));

  applyWallpaper(payload);
}

export function restoreSavedWallpaper() {
  const savedPayload = readSavedWallpaperPayload();

  if (!savedPayload) {
    return;
  }

  applyWallpaper(savedPayload);
}

export function getSavedWallpaperId() {
  return localStorage.getItem(WALLPAPER_ID_KEY) ?? localStorage.getItem(LEGACY_WALLPAPER_ID_KEY);
}

function readSavedWallpaperPayload() {
  const rawPayload = localStorage.getItem(WALLPAPER_PAYLOAD_KEY);

  if (rawPayload) {
    try {
      const parsedPayload = JSON.parse(rawPayload);

      if (isValidStoredWallpaper(parsedPayload)) {
        return parsedPayload;
      }
    } catch {
      localStorage.removeItem(WALLPAPER_PAYLOAD_KEY);
    }
  }

  const legacyValue = localStorage.getItem(LEGACY_WALLPAPER_VALUE_KEY);
  const legacyId = localStorage.getItem(LEGACY_WALLPAPER_ID_KEY);

  if (!legacyValue) {
    return null;
  }

  return {
    id: legacyId ?? "legacy-wallpaper",
    type: isLikelyImagePath(legacyValue) ? "image" : "custom",
    value: normalizeLegacyWallpaperValue(legacyValue)
  };
}

function applyWallpaper(wallpaper) {
  document.documentElement.style.setProperty(
    "--desktop-wallpaper",
    getWallpaperCssValue(wallpaper)
  );
}

function validateWallpaper(wallpaper) {
  if (!wallpaper || typeof wallpaper !== "object") {
    throw new Error("saveWallpaper expected a wallpaper object.");
  }

  if (typeof wallpaper.id !== "string" || wallpaper.id.trim() === "") {
    throw new Error("Wallpaper must contain a non-empty id.");
  }

  if (typeof wallpaper.value !== "string" || wallpaper.value.trim() === "") {
    throw new Error("Wallpaper must contain a non-empty value.");
  }
}

function isValidStoredWallpaper(value) {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof value.id === "string" &&
      typeof value.value === "string"
  );
}

function isLikelyImagePath(value) {
  return /\.(?:avif|gif|jpe?g|png|svg|webp)(?:[?#].*)?$/i.test(value);
}

function normalizeLegacyWallpaperValue(value) {
  const urlMatch = /^url\(["']?(.*?)["']?\)$/i.exec(value.trim());
  return urlMatch ? urlMatch[1] : value;
}
