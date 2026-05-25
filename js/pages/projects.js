import { fetchJSON } from "../services/fetchJSON.js";

export async function createProjectsPage() {
  const projects = await fetchJSON("js/data/projects.json");

  const page = document.createElement("section");
  page.className = "projects-page window-page";

  const heading = document.createElement("h2");
  heading.className = "window-page-title";
  heading.textContent = "Projects";

  const intro = document.createElement("p");
  intro.className = "window-page-text";
  intro.textContent =
    "These projects are loaded from JSON data. Later, the same structure can be replaced by a real backend API.";

  const list = document.createElement("div");
  list.className = "project-list";

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const title = document.createElement("h3");
    title.className = "project-card__title";
    title.textContent = project.title;

    const description = document.createElement("p");
    description.className = "project-card__description";
    description.textContent = project.description;

    const status = document.createElement("p");
    status.className = "project-card__status";
    status.textContent = `Status: ${project.status}`;

    const techList = document.createElement("ul");
    techList.className = "project-card__tech-list";

    project.technologies.forEach((technology) => {
      const item = document.createElement("li");
      item.className = "project-card__tech-item";
      item.textContent = technology;
      techList.append(item);
    });

    card.append(title, description, status, techList);

    const links = createProjectLinks(project.links);

    if (links) {
      card.append(links);
    }

    list.append(card);
  });

  page.append(heading, intro, list);

  return page;
}

function createProjectLinks(links) {
  if (!links || typeof links !== "object") {
    return null;
  }

  const entries = Object.entries(links).filter(([, href]) => {
    return typeof href === "string" && href.trim() !== "";
  });

  if (entries.length === 0) {
    return null;
  }

  const list = document.createElement("div");
  list.className = "project-card__links";

  entries.forEach(([label, href]) => {
    const link = document.createElement("a");
    link.className = "document-link";
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label.charAt(0).toUpperCase() + label.slice(1);

    list.append(link);
  });

  return list;
}
