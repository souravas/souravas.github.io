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
    <legend>Text size</legend>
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
  const localKey = "look:" + location.pathname.split("/")[1];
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
      fields.innerHTML = `<div data-theme-controls class="settings-choices"><label><input name="local" type="checkbox"><span class="settings-chip">Only this ${reading ? "section" : "page"}</span></label><label><input name="system" type="checkbox"><span class="settings-chip">Use system theme</span></label></div>
      <p class="settings-note" data-scope></p><div class="saved-themes"></div>
      ${reading ? textSizeField() : ""}<fieldset class="settings-field">
        <legend>Theme</legend>
        <p class="theme-scheme" id="dark-themes">Dark</p>
        <div class="themes" data-scheme="dark" role="group" aria-labelledby="dark-themes"></div>
        <p class="theme-scheme" id="light-themes">Light</p>
        <div class="themes" data-scheme="light" role="group" aria-labelledby="light-themes"></div>
      </fieldset>
      ${accentField("accent", timer ? "Focus" : "Accent")}
      ${timer ? accentField("breakColor", "Breaks") : ""}<p class="settings-note" data-adjust hidden>Accent adjusted for readability.</p>
      <fieldset class="settings-field">
        <legend>Background</legend>
        <div class="settings-choices">
          <label><input type="radio" name="background" value="plain" /><span class="settings-chip">Plain</span></label>
          <label><input type="radio" name="background" value="tint" /><span class="settings-chip">Tinted</span></label>
        </div>
      </fieldset><div class="saved-themes"><button class="settings-chip" type="button" data-star></button><button class="settings-chip" type="button" data-reset>Reset appearance</button></div>`;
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
    fields.querySelector("[name=local]").checked = local;
    fields.querySelector("[name=system]").checked = system;
    fields.querySelector("[data-scope]").textContent = (local ? "Overrides your site theme here." : "Applies to all personal pages without an override.") + (system ? " Paper by day, Graphite at night." : "");
    fields.querySelector("[data-adjust]").hidden = timer
      ? settings.accent === paint["--focus"] && settings.breakColor === paint["--break"]
      : settings.accent === paint["--accent"];
    fields.querySelector("[data-star]").textContent = favorites.includes(settings.theme) ? "★ Remove favorite" : "☆ Add favorite";
    const saved = fields.querySelector(".saved-themes");
    saved.replaceChildren(...favorites.map(id => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "settings-chip";
      button.textContent = "★ " + THEMES[id].name;
      button.onclick = () => choose(id);
      return button;
    }));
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
    favorites = Array.isArray(ids) ? ids.filter(id => Object.hasOwn(THEMES, id)) : [];
    apply({ ...(system ? { theme: media.matches ? "paper" : "graphite" } : active), textSize: legacy.textSize });
  }

  function persist() {
    function record(value) {
      const { textSize, ...colors } = value;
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
    const { name, value, checked } = target;
    if (name === "theme") return choose(value);
    if (name === "textSize") {
      apply({ ...settings, textSize: Number(value) });
      saveSettings(key, { textSize: settings.textSize });
      return;
    }
    if (name === "local") {
      local = checked;
      if (!local) {
        try { localStorage.removeItem(localKey); } catch {}
        restore();
        return;
      }
      showControls();
    } else if (name === "system") {
      system = checked;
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
