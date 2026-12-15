/* Fungsi utilitas bersama yang bisa dipakai oleh semua anggota tim */
window.AppUtils = {
  qs(selector, scope = document) {
    return scope.querySelector(selector);
  },

  qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  },
};
