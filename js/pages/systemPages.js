import { fetchJSON } from "../services/fetchJSON.js";
import { resolveAppUrl } from "../services/urlPaths.js";

export async function createSystemPageContent(pageId) {
  const pages = await fetchJSON("js/data/systemPages.json");
  const pageData = pages[pageId];

  if (!pageData) {
    return createUnknownPage(pageId);
  }

  return createSystemPage(pageData);
}

function createSystemPage(pageData) {
  const page = createPageShell(pageData.title, pageData.intro);

  if (Array.isArray(pageData.sections)) {
    pageData.sections.forEach((section) => {
      page.append(createSection(section.title, section.items));
    });
  }

  if (Array.isArray(pageData.links) && pageData.links.length > 0) {
    page.append(createLinksSection("Open documents", pageData.links));
  }

  if (Array.isArray(pageData.paragraphs)) {
    pageData.paragraphs.forEach((paragraphText) => {
      page.append(createParagraph(paragraphText));
    });
  }

  return page;
}

function createUnknownPage(pageId) {
  return createPageShell(
    "System page not found",
    `No system page is registered for: ${pageId}`
  );
}

function createPageShell(titleText, introText) {
  const page = document.createElement("section");
  page.className = "window-page system-page";

  const title = document.createElement("h3");
  title.className = "window-page-title";
  title.textContent = titleText;

  page.append(title, createParagraph(introText));

  return page;
}

function createParagraph(text) {
  const paragraph = document.createElement("p");
  paragraph.className = "window-page-text";
  paragraph.textContent = text;

  return paragraph;
}

function createSection(titleText, items) {
  const fragment = document.createDocumentFragment();

  const title = document.createElement("h4");
  title.textContent = titleText;

  const list = document.createElement("ul");

  items.forEach((itemText) => {
    const item = document.createElement("li");
    item.textContent = itemText;
    list.append(item);
  });

  fragment.append(title, list);

  return fragment;
}

function createLinksSection(titleText, links) {
  const fragment = document.createDocumentFragment();

  const title = document.createElement("h4");
  title.textContent = titleText;

  const list = document.createElement("ul");
  list.className = "document-link-list";

  links.forEach((linkData) => {
    const item = document.createElement("li");

    const link = document.createElement("a");
    link.className = "document-link";
    link.href = resolveAppUrl(linkData.href);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = linkData.label;

    item.append(link);
    list.append(item);
  });

  fragment.append(title, list);

  return fragment;
}
