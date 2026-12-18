(() => {
  const key = "ddcFinderTheme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  let preference;
  try {
    preference = localStorage.getItem(key) || localStorage.getItem("ddc-theme");
  } catch (_) {}

  function sync() {
    const theme = preference || (system.matches ? "dark" : "light");
    const dark = theme === "dark";
    root.dataset.theme = theme;
    const icon = document.querySelector("#theme-icon");
    const text = document.querySelector("#theme-text");
    const toggle = document.querySelector("#theme-toggle");
    if (icon) icon.textContent = dark ? "☀️" : "🌙";
    if (text) text.textContent = dark ? "Light" : "Dark";
    if (toggle) toggle.setAttribute("aria-label", dark ? "Light theme" : "Dark theme");
  }

  sync();
  system.addEventListener("change", sync);
  document.addEventListener("DOMContentLoaded", () => {
    sync();
    document.querySelector("#theme-toggle")?.addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem(key, preference); } catch (_) {}
      sync();
    });
  });
})();
