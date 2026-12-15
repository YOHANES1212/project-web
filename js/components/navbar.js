/* Logika komponen Navbar (toggle menu mobile) */
window.initNavbar = function initNavbar() {
  const toggleBtn = document.querySelector("[data-navbar-toggle]");
  const menu = document.querySelector("[data-navbar-menu]");

  if (!toggleBtn || !menu) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
};
