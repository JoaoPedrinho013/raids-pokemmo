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
}

applyTheme();
lightPreference.addEventListener("change", applyTheme);

document.addEventListener("DOMContentLoaded", () => {
  const themeSelect = document.getElementById("theme");
  themeSelect.value = theme;
  themeSelect.addEventListener("change", () => {
    theme = themeSelect.value;
    applyTheme();
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // The theme is still available for the current page.
    }
  });
  window.addEventListener("storage", ({ key }) => {
    if (key !== themeKey) return;
    theme = storedTheme();
    themeSelect.value = theme;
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
