const POWER_OVERLAY_ID = "portfolio-power-overlay";

export function restartPage() {
  const overlay = createPowerOverlay({
    modifier: "restart",
    title: "Restarting",
    message: "Elias Portfolio OS is restarting..."
  });

  document.body.append(overlay);

  window.setTimeout(() => {
    window.location.reload();
  }, 900);
}

export function shutdownPage() {
  const overlay = createPowerOverlay({
    modifier: "shutdown",
    title: "Shutting down",
    message: "Saving frontend state and closing the desktop session..."
  });

  document.body.append(overlay);

  window.setTimeout(() => {
    try {
      window.close();
    } catch {
      // Browser security usually blocks this for normal tabs.
    }

    renderPoweredOffState(overlay);
  }, 1100);
}

function createPowerOverlay({ modifier, title, message }) {
  removeExistingPowerOverlay();

  const overlay = document.createElement("section");
  overlay.id = POWER_OVERLAY_ID;
  overlay.className = `power-overlay power-overlay--${modifier}`;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", title);

  const panel = document.createElement("div");
  panel.className = "power-overlay__panel";

  const logo = document.createElement("div");
  logo.className = "power-overlay__logo";
  logo.setAttribute("aria-hidden", "true");
  logo.textContent = "E";

  const heading = document.createElement("h2");
  heading.className = "power-overlay__title";
  heading.textContent = title;

  const text = document.createElement("p");
  text.className = "power-overlay__text";
  text.textContent = message;

  const loader = document.createElement("div");
  loader.className = "power-overlay__loader";
  loader.setAttribute("aria-hidden", "true");

  panel.append(logo, heading, text, loader);
  overlay.append(panel);

  return overlay;
}

function renderPoweredOffState(overlay) {
  overlay.className = "power-overlay power-overlay--off";
  overlay.replaceChildren();

  const panel = document.createElement("div");
  panel.className = "power-overlay__panel";

  const title = document.createElement("h2");
  title.className = "power-overlay__title";
  title.textContent = "Elias Portfolio OS is shut down";

  const text = document.createElement("p");
  text.className = "power-overlay__text";
  text.textContent =
    "The browser blocked automatic tab closing. This black screen is the safe shutdown fallback.";

  const restartButton = document.createElement("button");
  restartButton.className = "power-overlay__button";
  restartButton.type = "button";
  restartButton.textContent = "Restart";
  restartButton.addEventListener("click", () => {
    window.location.reload();
  });

  panel.append(title, text, restartButton);
  overlay.append(panel);

  restartButton.focus();
}

function removeExistingPowerOverlay() {
  const existingOverlay = document.getElementById(POWER_OVERLAY_ID);

  if (existingOverlay) {
    existingOverlay.remove();
  }
}