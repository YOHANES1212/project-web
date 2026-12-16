/* Skrip khusus halaman Contact (pages/contact.html) */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const setError = (name, message) => {
    const input = form.elements[name];
    const error = form.querySelector(`[data-error-for="${name}"]`);
    if (input) input.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message;
  };

  /* Contact form validation */
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    setError("name", name.length < 2 ? "Enter a name with at least 2 characters." : "");
    setError("email", !emailPattern.test(email) ? "Enter a valid email address." : "");
    setError("message", message.length < 10 ? "Enter at least 10 characters." : "");

    const valid = name.length >= 2 && emailPattern.test(email) && message.length >= 10;
    const status = form.querySelector(".form-status");

    if (!valid) {
      status.textContent = "Please check the highlighted fields.";
      status.style.color = "#c83c38";
      return;
    }

    status.textContent = "Message sent successfully. Thank you!";
    status.style.color = "#4d7c43";
    form.reset();
  });
});
