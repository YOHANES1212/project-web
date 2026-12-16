/* Navbar responsif */
window.initNavbar = function initNavbar() {
  const toggleBtn = document.querySelector("[data-navbar-toggle]");
  const menu = document.querySelector("[data-navbar-menu]");
  if (!toggleBtn || !menu) return;

  const setOpen = (isOpen) => {
    menu.classList.toggle("is-open", isOpen);
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  };

  toggleBtn.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
};
