// Run before stylesheets so the saved theme is applied before first paint.
(function () {
  const key = "maize-handtools.theme";
  const valid = value => ["system", "day", "night"].includes(value);
  let mode = "system";
  try {
    const saved = localStorage.getItem(key);
    if (valid(saved)) mode = saved;
  } catch (_) { /* Storage may be unavailable. */ }
  const preference = typeof matchMedia === "function"
    ? matchMedia("(prefers-color-scheme: dark)") : null;
  function apply() {
    const root = document.documentElement;
    root.dataset.themeMode = mode;
    root.dataset.theme = mode === "system" ? (preference?.matches ? "night" : "day") : mode;
    for (const control of document.querySelectorAll("[data-theme-select]")) control.value = mode;
  }
  apply();
  const changed = () => { if (mode === "system") apply(); };
  if (preference?.addEventListener) preference.addEventListener("change", changed);
  else if (preference?.addListener) preference.addListener(changed);
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    mode = valid(event.newValue) ? event.newValue : "system";
    apply();
  });
  document.addEventListener("DOMContentLoaded", () => {
    for (const control of document.querySelectorAll("[data-theme-select]")) {
      control.value = mode;
      control.addEventListener("change", () => {
        mode = valid(control.value) ? control.value : "system";
        try { localStorage.setItem(key, mode); } catch (_) { /* Keep the current page usable. */ }
        apply();
      });
    }
  });
})();
