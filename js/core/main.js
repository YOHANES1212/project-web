/* Global scripts used on every page */
document.addEventListener("DOMContentLoaded", () => {
  if (typeof window.initNavbar === "function") {
    window.initNavbar();
  }

  const root = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = savedTheme || (prefersDark ? "dark" : "light");
  root.dataset.theme = theme;

  const toggle = document.querySelector("[data-theme-toggle]");
  const icon = document.querySelector("[data-theme-icon]");
  const updateThemeButton = () => {
    const isDark = root.dataset.theme === "dark";
    if (icon) icon.textContent = isDark ? "☀" : "☾";
    if (toggle) {
      toggle.setAttribute("aria-label", isDark ? "Enable light mode" : "Enable dark mode");
      toggle.setAttribute("aria-pressed", String(isDark));
    }
  };
  updateThemeButton();

  if (toggle) {
    toggle.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("portfolio-theme", root.dataset.theme);
      updateThemeButton();
    });
  }

  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
