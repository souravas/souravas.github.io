// Inlined before the stylesheet on pages with a theme picker.
(() => {
  try {
    const root = document.documentElement;
    const page = root.dataset.appearance;
    const saved = JSON.parse(localStorage.getItem(`${page}-settings`));
    if (page === "pomodoro") {
      const timer = JSON.parse(localStorage.getItem("pomodoro"));
      if (timer?.mode === "break" || timer?.mode === "long") root.dataset.mode = timer.mode;
      if (saved?.background === "tint") root.dataset.bg = "tint";
    }
    if (page === "learn" && saved?.textSize >= 0.5 && saved.textSize <= 2) root.style.setProperty("--text-size", saved.textSize);
    const tokens = /^--(?:bg|line|rule|edge|text|heading|body|muted|accent|hover|face|face-hover|face-line|face-lip|icon|legend|code-bg|comment|literal|base-bg|base-line|base-rule|base-muted|focus|break)$/;
    for (const [key, value] of Object.entries(saved?.paint ?? {})) {
      const valid = key === "--scheme"
        ? value === "light" || value === "dark"
        : tokens.test(key) && typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
      if (valid) root.style.setProperty(key, value);
    }
    const bg = root.style.getPropertyValue("--bg") || root.style.getPropertyValue("--base-bg");
    if (bg) document.querySelector('meta[name="theme-color"]').content = bg;
  } catch {}
})();
