export function createAboutPage() {
  const container = document.createElement("section");
  container.className = "window-page window-page--about";

  const title = document.createElement("h3");
  title.textContent = "About Me";

  const intro = document.createElement("p");
  intro.textContent =
    "My name is Elias Bougioukidis. I am learning frontend development by building a Windows 7-style portfolio with HTML, CSS, JavaScript, and JSON.";

  const goal = document.createElement("p");
  goal.textContent =
    "This project is made for a company visit to Schoox. The goal is to show clean structure, creativity, and the ability to build a frontend from small reusable parts.";

  const listTitle = document.createElement("h4");
  listTitle.textContent = "Current focus";

  const list = document.createElement("ul");

  const items = [
    "JavaScript DOM rendering",
    "JSON-driven data",
    "Component-based frontend structure",
    "Git and GitHub workflow",
    "Future backend-ready architecture"
  ];

  for (const itemText of items) {
    const item = document.createElement("li");
    item.textContent = itemText;
    list.appendChild(item);
  }

  container.appendChild(title);
  container.appendChild(intro);
  container.appendChild(goal);
  container.appendChild(listTitle);
  container.appendChild(list);

  return container;
}