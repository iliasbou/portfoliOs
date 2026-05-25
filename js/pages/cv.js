import { fetchJSON } from "../services/fetchJSON.js";
import { resolveAppUrl } from "../services/urlPaths.js";

export async function createCvPage() {
  const cv = await fetchJSON("js/data/cv.json");

  const page = document.createElement("section");
  page.className = "cv-page window-page";

  const header = document.createElement("header");
  header.className = "cv-page__header";

  const titleGroup = document.createElement("div");
  titleGroup.className = "cv-page__title-group";

  const heading = document.createElement("h2");
  heading.className = "window-page-title";
  heading.textContent = cv.name;

  const meta = document.createElement("p");
  meta.className = "cv-page__meta";
  meta.textContent = `${cv.location} · ${cv.phone} · ${cv.email}`;

  titleGroup.append(heading, meta);

  const actions = document.createElement("div");
  actions.className = "cv-page__actions";

  cv.documents.forEach((documentLink) => {
    const link = document.createElement("a");
    link.className = "cv-page__document-link";
    link.href = resolveAppUrl(documentLink.path);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = documentLink.label;

    actions.append(link);
  });

  header.append(titleGroup, actions);

  const profileSection = createTextSection("Professional Profile", cv.profile);
  const experienceSection = createExperienceSection(cv.experience);
  const educationSection = createListSection("Education", cv.education);
  const skillsSection = createTagSection("Skills", cv.skills);
  const languagesSection = createListSection("Languages", cv.languages);
  const additionalSection = createListSection("Additional Information", cv.additional);

  page.append(
    header,
    profileSection,
    experienceSection,
    educationSection,
    skillsSection,
    languagesSection,
    additionalSection
  );

  return page;
}

function createTextSection(titleText, bodyText) {
  const section = document.createElement("section");
  section.className = "cv-section";

  const title = document.createElement("h3");
  title.className = "cv-section__title";
  title.textContent = titleText;

  const paragraph = document.createElement("p");
  paragraph.className = "window-page-text";
  paragraph.textContent = bodyText;

  section.append(title, paragraph);

  return section;
}

function createExperienceSection(experienceItems) {
  const section = document.createElement("section");
  section.className = "cv-section";

  const title = document.createElement("h3");
  title.className = "cv-section__title";
  title.textContent = "Work Experience";

  section.append(title);

  experienceItems.forEach((experience) => {
    const article = document.createElement("article");
    article.className = "cv-experience";

    const role = document.createElement("h4");
    role.className = "cv-experience__role";
    role.textContent = experience.role;

    const meta = document.createElement("p");
    meta.className = "cv-experience__meta";
    meta.textContent = `${experience.company} — ${experience.location} | ${experience.period}`;

    const list = document.createElement("ul");
    list.className = "cv-list";

    experience.items.forEach((itemText) => {
      const item = document.createElement("li");
      item.textContent = itemText;
      list.append(item);
    });

    article.append(role, meta, list);
    section.append(article);
  });

  return section;
}

function createListSection(titleText, items) {
  const section = document.createElement("section");
  section.className = "cv-section";

  const title = document.createElement("h3");
  title.className = "cv-section__title";
  title.textContent = titleText;

  const list = document.createElement("ul");
  list.className = "cv-list";

  items.forEach((itemText) => {
    const item = document.createElement("li");
    item.textContent = itemText;
    list.append(item);
  });

  section.append(title, list);

  return section;
}

function createTagSection(titleText, items) {
  const section = document.createElement("section");
  section.className = "cv-section";

  const title = document.createElement("h3");
  title.className = "cv-section__title";
  title.textContent = titleText;

  const list = document.createElement("ul");
  list.className = "cv-tag-list";

  items.forEach((itemText) => {
    const item = document.createElement("li");
    item.className = "cv-tag-list__item";
    item.textContent = itemText;
    list.append(item);
  });

  section.append(title, list);

  return section;
}
