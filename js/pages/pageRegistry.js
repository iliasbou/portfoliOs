import { createAboutPage } from "./about.js";
import { createProjectsPage } from "./projects.js";
import { createContactPage } from "./contact.js";
import { createWallpapersPage } from "./wallpapers.js";
import { createTerminalPage } from "./terminal.js";
import { createCvPage } from "./cv.js";
import { createCalculatorPage } from "./calculator.js";
import { createLiveChatPage } from "./liveChat.js";

const pageRegistry = {
  about: createAboutPage,
  projects: createProjectsPage,
  contact: createContactPage,
  wallpapers: createWallpapersPage,
  terminal: createTerminalPage,
  cv: createCvPage,
  calculator: createCalculatorPage,
  liveChat: createLiveChatPage
};

export async function createPageContent(pageId) {
  const pageFactory = pageRegistry[pageId];

  if (!pageFactory) {
    const fallback = document.createElement("section");
    fallback.className = "window-page";

    const title = document.createElement("h2");
    title.className = "window-page-title";
    title.textContent = "Page not found";

    const message = document.createElement("p");
    message.className = "window-page-text";
    message.textContent = `No page is registered for "${pageId}".`;

    fallback.append(title, message);

    return fallback;
  }

  return await pageFactory();
}