import { fetchJSON } from "../services/fetchJSON.js";

export async function showLoginScreen() {
  const loginData = await fetchJSON("js/data/loginScreen.json");

  return new Promise((resolve) => {
    const overlay = document.createElement("section");
    overlay.className = "login-screen";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", loginData.title);

    const panel = document.createElement("div");
    panel.className = "login-screen__panel";

    const brand = document.createElement("div");
    brand.className = "login-screen__brand";

    const title = document.createElement("h1");
    title.className = "login-screen__title";
    title.textContent = loginData.title;

    const subtitle = document.createElement("p");
    subtitle.className = "login-screen__subtitle";
    subtitle.textContent = loginData.subtitle;

    brand.append(title, subtitle);

    const userCard = document.createElement("button");
    userCard.className = "login-screen__user-card";
    userCard.type = "button";
    userCard.setAttribute("aria-label", `Log in as ${loginData.user.name}`);

    const avatar = document.createElement("div");
    avatar.className = "login-screen__avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = loginData.user.avatarLetter;

    const userInfo = document.createElement("span");
    userInfo.className = "login-screen__user-info";

    const userName = document.createElement("strong");
    userName.className = "login-screen__user-name";
    userName.textContent = loginData.user.name;

    const userRole = document.createElement("span");
    userRole.className = "login-screen__user-role";
    userRole.textContent = loginData.user.role;

    userInfo.append(userName, userRole);
    userCard.append(avatar, userInfo);

    const hint = document.createElement("p");
    hint.className = "login-screen__hint";
    hint.textContent = loginData.hint;

    const loginButton = document.createElement("button");
    loginButton.className = "login-screen__button";
    loginButton.type = "button";
    loginButton.textContent = loginData.buttonLabel;

    const welcomeState = document.createElement("div");
    welcomeState.className = "login-screen__welcome";
    welcomeState.hidden = true;

    const loader = document.createElement("div");
    loader.className = "login-screen__loader";
    loader.setAttribute("aria-hidden", "true");

    const welcomeText = document.createElement("p");
    welcomeText.className = "login-screen__welcome-text";
    welcomeText.textContent = loginData.loadingLabel;

    welcomeState.append(loader, welcomeText);

    const footer = document.createElement("p");
    footer.className = "login-screen__footer";
    footer.textContent = loginData.footer;

    panel.append(brand, userCard, hint, loginButton, welcomeState, footer);
    overlay.append(panel);
    document.body.append(overlay);

    let loginStarted = false;

    function beginLogin() {
      if (loginStarted) {
        return;
      }

      loginStarted = true;
      userCard.disabled = true;
      loginButton.disabled = true;
      loginButton.hidden = true;
      hint.hidden = true;
      welcomeState.hidden = false;
      overlay.classList.add("login-screen--welcome");

      window.setTimeout(() => {
        overlay.classList.add("login-screen--leaving");

        window.setTimeout(() => {
          overlay.remove();
          resolve();
        }, 360);
      }, Number(loginData.loginDelayMs) || 950);
    }

    userCard.addEventListener("click", beginLogin);
    loginButton.addEventListener("click", beginLogin);

    requestAnimationFrame(() => {
      userCard.focus();
    });
  });
}
