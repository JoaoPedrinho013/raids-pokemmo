const themeKey = "raids-pokemmo-theme";
const lightPreference = window.matchMedia("(prefers-color-scheme: light)");
const themes = ["system", "light", "dark"];
const root = document.documentElement;

function storedTheme() {
  try {
    const value = localStorage.getItem(themeKey);
    return themes.includes(value) ? value : "system";
  } catch {
    return "system";
  }
}

let theme = storedTheme();

function applyTheme() {
  const resolved = theme === "system" ? (lightPreference.matches ? "light" : "dark") : theme;
  root.dataset.theme = resolved;
  document.querySelector('meta[name="theme-color"]').content = resolved === "light" ? "#fcfff9" : "#151e19";
  const button = document.getElementById("theme-toggle");
  if (button) {
    const action = resolved === "light" ? "Ativar tema escuro" : "Ativar tema claro";
    button.setAttribute("aria-label", action);
    button.title = action;
    button.firstElementChild.textContent = resolved === "light" ? "☾" : "☀";
  }
}

applyTheme();
lightPreference.addEventListener("change", applyTheme);

document.addEventListener("DOMContentLoaded", () => {
  const themeButton = document.getElementById("theme-toggle");
  applyTheme();
  themeButton.addEventListener("click", () => {
    theme = root.dataset.theme === "light" ? "dark" : "light";
    applyTheme();
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The theme is still available for the current page.
    }
  });
  window.addEventListener("storage", ({ key }) => {
    if (key !== themeKey && key !== null) return;
    theme = storedTheme();
    applyTheme();
  });

  const raidSheet = document.getElementById("raid-sheet");
  const raidMenu = document.querySelector("[data-raid-menu]");
  if (typeof raidSheet.showModal === "function") {
    raidMenu.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      raidSheet.showModal();
    });
  }

  const playerLinks = [...document.querySelectorAll(".team-picker a")];
  const turnShortcut = document.querySelector('.app-nav a[href="#turnos"]');
  const teamShortcut = document.querySelector('.app-nav a[href="#times"]');
  for (const link of playerLinks) {
    link.addEventListener("click", () => {
      document.getElementById(link.hash.slice(1)).open = true;
    });
  }

  function revealLinkedPlayer() {
    const selected = playerLinks.find(link => link.hash === location.hash);
    for (const link of playerLinks) {
      if (link === selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    if (turnShortcut && teamShortcut) {
      const current = selected || location.hash === "#times" ? teamShortcut :
        location.hash === "#turnos" ? turnShortcut : raidMenu;
      for (const shortcut of [raidMenu, turnShortcut, teamShortcut]) {
        if (shortcut === current) shortcut.setAttribute("aria-current", "location");
        else shortcut.removeAttribute("aria-current");
      }
    }
    if (!selected) return;
    const player = document.getElementById(selected.hash.slice(1));
    player.open = true;
    player.scrollIntoView({ block: "start" });
  }
  revealLinkedPlayer();
  window.addEventListener("hashchange", revealLinkedPlayer);
});
