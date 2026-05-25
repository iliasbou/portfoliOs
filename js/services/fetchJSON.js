import { resolveAppUrl } from "./urlPaths.js";

export async function fetchJSON(path) {
  const url = resolveAppUrl(path);
  const response = await fetch(url, {
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to load JSON file: ${path} (${response.status} ${response.statusText})`);
  }

  try {
    return await response.json();
  } catch (error) {
    throw new Error(`Invalid JSON file: ${path}`, { cause: error });
  }
}
