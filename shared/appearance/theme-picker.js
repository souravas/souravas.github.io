import { THEMES } from "./themes.js";
import { blend, normalizeAppearance, readSettings, saveSettings, TEXT_SIZES, themePaint } from "./appearance.js";

// Each radio shows the theme's background and two accents in its own colours.
function fillThemeChoices(fields) {
  const dark = fields.querySelector('[data-scheme="dark"]');
  const light = fields.querySelector('[data-scheme="light"]');
  for (const [key, theme] of Object.entries(THEMES)) {
    const label = document.createElement("label");
    label.className = "theme";
    for (const token of ["bg", "rule", "text", "focus", "break"]) {
      label.style.setProperty(`--t-${token}`, theme[token]);
    }

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "theme";
    input.value = key;

    const face = document.createElement("span");
    face.className = "theme-face";
    const dots = document.createElement("span");
    dots.className = "theme-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.append(document.createElement("i"), document.createElement("i"));
    const title = document.createElement("span");
    title.className = "theme-name";
    title.textContent = theme.name;

    face.append(dots, title);
    label.append(input, face);
    const list = theme.scheme === "light" ? light : dark;
    list.append(label);
  }
}

function accentField(name, label) {
  return `<fieldset class="settings-field">
    <legend>${label}</legend>
    <div class="settings-swatches" data-swatches="${name}"></div>
    <label class="settings-custom"><input type="color" name="${name}" aria-label="Custom color for ${label}" /> Custom color</label>
  </fieldset>`;
}

function textSizeField() {
  const sizes = [...TEXT_SIZES].map(([size, label]) =>
    `<label><input type="radio" name="textSize" value="${size}" /><span class="settings-chip">${label}</span></label>`);
  return `<fieldset class="settings-field">
    <legend>Text size for learning pages</legend>
    <div class="settings-choices">${sizes.join("")}</div>
  </fieldset>`;
}

export function initAppearance(fields) {
  const root = document.documentElement;
  const page = root.dataset.appearance;
  const key = `${page}-settings`;
  const timer = page === "pomodoro";
  const reading = page === "learn";
  const meta = document.querySelector('meta[name="theme-color"]');
  const siteKey = "personal-look";
  const localKey = "look:" + location.pathname.replace(/^\/|\/$/g, "");
  const favoritesKey = "favorite-themes";
  const media = matchMedia("(prefers-color-scheme: light)");
  let local, system, favorites;
  let settings;
  let paint;
  let controlsTheme;

  function updateBrowserColor() {
    let bg = paint["--bg"];
    if (timer) {
      bg = paint["--base-bg"];
      const accent = root.dataset.mode === "focus" ? paint["--focus"] : paint["--break"];
      if (settings.background === "tint") bg = blend(accent, bg, 0.12);
    }
    meta.content = bg;
  }

  function showControls() {
    if (!controlsTheme) {
      const pair = (name, title, labels) => `<fieldset class="settings-field">
        <legend>${title}</legend><div class="settings-choices split">
        ${labels.map((label, i) => `<label><input type="radio" name="${name}" value="${i}"><span class="settings-chip">${label}</span></label>`).join("")}
        </div></fieldset>`;
      fields.innerHTML = `<div class="saved-themes"></div>
        <button type="button" class="settings-chip" data-star></button>
        ${reading ? textSizeField() : ""}
        ${pair("local", "Apply colors to", ["Personal pages", "Only this page"])}
        ${pair("system", "Theme", ["Manual", "System"])}
        <p class="settings-note" data-scope></p>
        <details class="palette-gallery"><summary>Browse all ${Object.keys(THEMES).length} themes</summary>
          <p class="theme-scheme" id="dark-themes">Dark</p>
          <div class="themes" data-scheme="dark" role="group" aria-labelledby="dark-themes"></div>
          <p class="theme-scheme" id="light-themes">Light</p>
          <div class="themes" data-scheme="light" role="group" aria-labelledby="light-themes"></div>
        </details>
        <details class="palette-gallery"><summary>Accent and background</summary>
          ${accentField("accent", timer ? "Focus" : "Accent")}
          ${timer ? accentField("breakColor", "Breaks") : ""}
          <p class="settings-note" data-adjust hidden>Accent adjusted for readability.</p>
          <fieldset class="settings-field"><legend>Background</legend><div class="settings-choices">
            <label><input type="radio" name="background" value="plain"><span class="settings-chip">Plain</span></label>
            <label><input type="radio" name="background" value="tint"><span class="settings-chip">Tinted</span></label>
          </div></fieldset>
          <button class="settings-chip" type="button" data-reset>Reset appearance</button>
        </details>`;
      fillThemeChoices(fields);
    }
    if (controlsTheme !== settings.theme) {
      for (const group of fields.querySelectorAll("[data-swatches]")) {
        group.replaceChildren(...THEMES[settings.theme].colors.map(([label, hex]) => {
          const input = document.createElement("input");
          input.type = "radio";
          input.name = group.dataset.swatches;
          input.value = hex;
          input.title = label;
          input.setAttribute("aria-label", label);
          input.style.setProperty("--swatch", hex);
          return input;
        }));
      }
      controlsTheme = settings.theme;
    }
    for (const input of fields.querySelectorAll("input")) {
      if (input.type === "color") input.value = settings[input.name];
      else input.checked = input.value === String(settings[input.name]);
    }
    for (const input of fields.querySelectorAll('[name="local"], [name="system"]')) {
      input.checked = Boolean(Number(input.value)) === (input.name === "local" ? local : system);
    }
    fields.querySelector("[data-scope]").textContent = system
      ? "Paper in light mode and Graphite in dark mode. Choosing a color switches to Manual."
      : local ? "This page overrides your site colors." : "Pages with their own colors keep them.";
    fields.querySelector("[data-adjust]").hidden = timer
      ? settings.accent === paint["--focus"] && settings.breakColor === paint["--break"]
      : settings.accent === paint["--accent"];
    fields.querySelector("[data-star]").textContent = favorites.includes(settings.theme) ? "★ Remove favorite" : "☆ Add favorite";
    const saved = fields.querySelector(".saved-themes");
    const ids = new Set([settings.theme, ...favorites, "graphite", "paper"]);
    const focused = document.activeElement?.dataset.palette;
    saved.replaceChildren(...Array.from(ids, id => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "theme";
      button.dataset.palette = id;
      const label = fields.querySelector('[name="theme"][value="' + id + '"]').parentElement;
      button.style.cssText = label.style.cssText;
      button.append(label.querySelector(".theme-face").cloneNode(true));
      button.setAttribute("aria-pressed", String(id === settings.theme));
      button.onclick = () => choose(id);
      return button;
    }));
    if (focused) saved.querySelector('[data-palette="' + focused + '"]')?.focus({ preventScroll:true });
  }

  function apply(saved) {
    const was = settings?.textSize;
    settings = normalizeAppearance(saved);
    paint = themePaint(settings, page);
    for (const [token, color] of Object.entries(paint)) root.style.setProperty(token, color);
    if (timer) root.dataset.bg = settings.background;
    if (reading) {
      root.style.setProperty("--text-size", settings.textSize);
      // A long page keeps the reader's place (document-reader.js).
      if (was && was !== settings.textSize) dispatchEvent(new CustomEvent("textsize", { detail: settings.textSize / was }));
    }
    updateBrowserColor();
    if (controlsTheme) showControls();
  }

  function restore() {
    const override = readSettings(localKey);
    const global = readSettings(siteKey);
    const legacy = readSettings(key);
    local = Boolean(override.theme);
    const active = local ? override : global.theme ? global : legacy;
    system = Boolean(active.system);
    const ids = readSettings(favoritesKey).ids;
    favorites = Array.isArray(ids) ? ids.filter(id => typeof id === "string" && Object.hasOwn(THEMES, id)) : [];
    apply({ ...(system ? { theme: media.matches ? "paper" : "graphite" } : active), textSize: legacy.textSize });
  }

  function persist() {
    function record(value) {
      const { textSize: _textSize, ...colors } = value;
      return { ...colors, paint: themePaint(value, "site"), timerPaint: themePaint(value, "pomodoro") };
    }
    const value = system ? normalizeAppearance() : settings;
    saveSettings(local ? localKey : siteKey, {
      ...record(value), system, day: system ? record(normalizeAppearance({ theme: "paper" })) : null,
    });
  }

  function choose(theme) {
    system = false;
    apply({ theme, background: settings.background, textSize: settings.textSize });
    persist();
  }
  fields.addEventListener("click", ({ target }) => {
    if (target.hasAttribute("data-star")) {
      const id = settings.theme;
      favorites = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
      saveSettings(favoritesKey, { ids: favorites });
      showControls();
    }
    if (target.hasAttribute("data-reset")) {
      system = false;
      if (reading) saveSettings(key, { textSize: 1 });
      apply({});
      persist();
    }
  });
  fields.addEventListener("input", ({ target }) => {
    const { name, value } = target;
    if (name === "theme") return choose(value);
    if (name === "textSize") {
      apply({ ...settings, textSize: Number(value) });
      saveSettings(key, { textSize: settings.textSize });
      return;
    }
    if (name === "local") {
      local = value === "1";
      if (!local) {
        try { localStorage.removeItem(localKey); } catch {}
        restore();
        return;
      }
      showControls();
    } else if (name === "system") {
      system = value === "1";
      apply(system ? { theme: media.matches ? "paper" : "graphite", textSize: settings.textSize } : settings);
    } else {
      system = false;
      apply({ ...settings, [name]: value });
    }
    persist();
  });

  restore();
  media.addEventListener("change", () => { if (system) restore(); });
  window.addEventListener("storage", (event) => {
    if ([siteKey, localKey, favoritesKey, key, null].includes(event.key)) restore();
  });
  addEventListener("pageshow", e => { if (e.persisted) restore(); });
  return { showControls, updateBrowserColor };
}
