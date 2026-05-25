import { fetchJSON } from "../services/fetchJSON.js";
import { resolveAppUrl, isExternalOrSpecialUrl } from "../services/urlPaths.js";

export async function createContactPage() {
  const contactData = await fetchJSON("js/data/contact.json");

  const page = document.createElement("section");
  page.className = "contact-page window-page";

  const heading = document.createElement("h2");
  heading.className = "window-page-title";
  heading.textContent = contactData.title;

  const intro = document.createElement("p");
  intro.className = "window-page-text";
  intro.textContent = contactData.intro;

  const contactList = document.createElement("div");
  contactList.className = "contact-list";

  contactData.items.forEach((contact) => {
    const item = document.createElement("article");
    item.className = "contact-card";

    const label = document.createElement("h3");
    label.className = "contact-card__label";
    label.textContent = contact.label;

    if (typeof contact.href === "string" && contact.href.trim() !== "") {
      const link = document.createElement("a");
      link.className = "contact-card__link";
      link.href = isExternalOrSpecialUrl(contact.href) ? contact.href : resolveAppUrl(contact.href);
      link.textContent = contact.value;

      if (link.protocol === "http:" || link.protocol === "https:") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      item.append(label, link);
    } else {
      const value = document.createElement("span");
      value.className = "contact-card__value";
      value.textContent = contact.value;

      item.append(label, value);
    }

    contactList.append(item);
  });

  page.append(heading, intro, contactList);

  if (typeof contactData.note === "string" && contactData.note.trim() !== "") {
    const note = document.createElement("p");
    note.className = "window-page-text";
    note.textContent = contactData.note;
    page.append(note);
  }

  return page;
}
