export function createDesktopIcon({ icon, onOpen }) {
  if (!icon || typeof icon.id !== "string") {
    throw new Error("createDesktopIcon requires an icon object with a string id.");
  }

  if (typeof icon.label !== "string") {
    throw new Error(`Desktop icon "${icon.id}" is missing a label.`);
  }

  if (typeof onOpen !== "function") {
    throw new Error(`Desktop icon "${icon.id}" requires an onOpen callback.`);
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = "desktop-icon";
  button.dataset.iconId = icon.id;
  button.setAttribute("aria-label", `Open ${icon.label}`);

  const image = document.createElement("span");
  image.className = "desktop-icon__image";
  image.textContent = icon.symbol ?? "□";

  const label = document.createElement("span");
  label.className = "desktop-icon__label";
  label.textContent = icon.label;

  button.append(image, label);

  button.addEventListener("click", () => {
    onOpen(icon);
  });

  return button;
}