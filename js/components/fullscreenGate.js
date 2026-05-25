import { fetchJSON } from "../services/fetchJSON.js";

export async function createFullscreenGate({ desktopElement, onUnlocked }) {
  if (!(desktopElement instanceof HTMLElement)) {
    throw new Error("createFullscreenGate expected desktopElement to be an HTMLElement.");
  }

  if (typeof onUnlocked !== "function") {
    throw new Error("createFullscreenGate expected onUnlocked to be a function.");
  }

  const gateData = await fetchJSON("js/data/fullscreenGate.json");

  const overlay = document.createElement("section");
  overlay.className = "fullscreen-gate";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", gateData.title);

  const panel = document.createElement("div");
  panel.className = "fullscreen-gate__panel";

  const title = document.createElement("h1");
  title.textContent = gateData.title;

  const message = document.createElement("p");
  message.textContent = gateData.message;

  const errorMessage = document.createElement("p");
  errorMessage.className = "fullscreen-gate__error";
  errorMessage.hidden = true;
  errorMessage.textContent = gateData.errorMessage;

  const actions = document.createElement("div");
  actions.className = "fullscreen-gate__actions";

  const fullscreenButton = document.createElement("button");
  fullscreenButton.type = "button";
  fullscreenButton.className = "fullscreen-gate__button fullscreen-gate__button--primary";
  fullscreenButton.textContent = gateData.primaryButtonLabel;

  const continueButton = document.createElement("button");
  continueButton.type = "button";
  continueButton.className = "fullscreen-gate__button fullscreen-gate__button--secondary";
  continueButton.textContent = gateData.secondaryButtonLabel;

  actions.append(fullscreenButton, continueButton);
  panel.append(title, message, errorMessage, actions);
  overlay.append(panel);
  document.body.append(overlay);

  let unlockHasRun = false;

  desktopElement.classList.add("fullscreen-locked");

  fullscreenButton.addEventListener("click", async () => {
    try {
      errorMessage.hidden = true;

      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }

      await unlock();
    } catch {
      errorMessage.hidden = false;
      continueButton.focus();
    }
  });

  continueButton.addEventListener("click", async () => {
    errorMessage.hidden = true;
    await unlock();
  });

  document.addEventListener("fullscreenchange", handleFullscreenChange);

  async function handleFullscreenChange() {
    if (document.fullscreenElement) {
      await unlock();
    }
  }

  async function unlock() {
    if (unlockHasRun) {
      return;
    }

    unlockHasRun = true;

    document.removeEventListener("fullscreenchange", handleFullscreenChange);

    desktopElement.classList.remove("fullscreen-locked");
    overlay.classList.add("fullscreen-gate--hidden");

    await onUnlocked();

    window.setTimeout(() => {
      overlay.remove();
    }, 250);
  }
}