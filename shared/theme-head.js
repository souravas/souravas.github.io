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
    const tokens = /^--(?:bg|line|rule|edge|text|heading|body|muted|accent|hover|face|face-hover|face-line|face-lip|icon|legend|code-bg|comment|literal|base-bg|base-line|base-rule|base-muted|focus|break)$/;
    for (const [key, color] of Object.entries(saved?.paint ?? {})) {
      if (tokens.test(key) && typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color)) {
        root.style.setProperty(key, color);
      }
    }
    const bg = root.style.getPropertyValue("--bg");
    if (bg) document.querySelector('meta[name="theme-color"]').content = bg;
  } catch {}
})();
