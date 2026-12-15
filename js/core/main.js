/* Inisialisasi skrip global yang berjalan di semua halaman */
document.addEventListener("DOMContentLoaded", () => {
  if (typeof window.initNavbar === "function") {
    window.initNavbar();
  }

  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
