import { createDesktop } from "./components/desktop.js";
import { createFullscreenGate } from "./components/fullscreenGate.js";
import { showLoginScreen } from "./components/loginScreen.js";
import { restoreSavedWallpaper } from "./services/wallpaperStorage.js";

main();

async function main() {
  try {
    document.title = "Elias Portfolio OS";

    const app = document.createElement("div");
    app.id = "app";
    app.className = "app";

    restoreSavedWallpaper();

    const desktop = await createDesktop();

    app.append(desktop);
    document.body.append(app);

    let sessionStarted = false;

    await createFullscreenGate({
      desktopElement: desktop,
      async onUnlocked() {
        if (sessionStarted) {
          return;
        }

        sessionStarted = true;

        try {
          await showLoginScreen();
        } catch (error) {
          renderFatalError(error);
        }
      }
    });
  } catch (error) {
    renderFatalError(error);
  }
}

function renderFatalError(error) {
  const message = document.createElement("pre");
  message.className = "fatal-error";

  if (error instanceof Error) {
    message.textContent = error.stack ?? error.message;
  } else {
    message.textContent = "Unknown application error.";
  }

  document.body.append(message);
}
