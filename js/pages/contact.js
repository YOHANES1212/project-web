/* Skrip khusus halaman Contact (pages/contact.html) */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Form siap dihubungkan dengan logika pengiriman data.");
    form.reset();
  });
});
