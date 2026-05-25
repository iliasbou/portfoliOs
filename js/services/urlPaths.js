const APP_ROOT_URL = new URL("../../", import.meta.url);
const EXTERNAL_OR_SPECIAL_URL_PATTERN = /^(?:[a-z][a-z\d+\-.]*:|#)/i;

export function getAppRootUrl() {
  return APP_ROOT_URL.toString();
}

export function isExternalOrSpecialUrl(value) {
  return typeof value === "string" && EXTERNAL_OR_SPECIAL_URL_PATTERN.test(value.trim());
}

export function resolveAppUrl(path) {
  if (typeof path !== "string") {
    throw new TypeError("resolveAppUrl expected a string path.");
  }

  const trimmedPath = path.trim();

  if (trimmedPath === "") {
    return APP_ROOT_URL.toString();
  }

  if (isExternalOrSpecialUrl(trimmedPath)) {
    return trimmedPath;
  }

  const projectRelativePath = trimmedPath.replace(/^\/+/, "");
  return new URL(projectRelativePath, APP_ROOT_URL).toString();
}

export function getWallpaperCssValue(wallpaper) {
  if (!wallpaper || typeof wallpaper !== "object") {
    throw new TypeError("getWallpaperCssValue expected a wallpaper object.");
  }

  if (typeof wallpaper.value !== "string" || wallpaper.value.trim() === "") {
    throw new Error("Wallpaper value must be a non-empty string.");
  }

  if (wallpaper.type === "image") {
    return `url("${resolveAppUrl(wallpaper.value)}")`;
  }

  return wallpaper.value;
}
