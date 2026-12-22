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


// Accessible light/dark theme switch with a remembered preference.
const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("portfolio-theme");
const systemPrefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
document.documentElement.dataset.theme =
  savedTheme || (systemPrefersDark ? "dark" : "light");

function updateThemeControl() {
  if (!themeToggle) return;
  const isDark = document.documentElement.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
  themeToggle.innerHTML = isDark
    ? '<span aria-hidden="true">☀</span><span class="theme-toggle-label">Light mode</span>'
    : '<span aria-hidden="true">☾</span><span class="theme-toggle-label">Dark mode</span>';
}

updateThemeControl();

themeToggle?.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("portfolio-theme", nextTheme);
  updateThemeControl();
});
