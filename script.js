// Small progressive enhancement: current year and accessible form feedback.
document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const status = document.querySelector("#form-status");
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      status.textContent = "Please complete the required fields with valid information.";
      return;
    }
    status.textContent = "Your form is valid. Connect a form service or backend to send this message.";
  });
}
