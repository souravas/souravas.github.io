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
  let settings;
  let paint;
  let controlsTheme;

  function updateBrowserColor() {
    let bg = paint["--bg"];
    if (timer) {
      bg = paint["--base-bg"];
      const accent = root.dataset.mode === "focus" ? settings.accent : settings.breakColor;
      if (settings.background === "tint") bg = blend(accent, bg, 0.12);
    }
    meta.content = bg;
  }

  function showControls() {
    if (!controlsTheme) {
      fields.innerHTML = `${reading ? textSizeField() : ""}<fieldset class="settings-field">
        <legend>Theme</legend>
        <p class="theme-scheme" id="dark-themes">Dark</p>
        <div class="themes" data-scheme="dark" role="group" aria-labelledby="dark-themes"></div>
        <p class="theme-scheme" id="light-themes">Light</p>
        <div class="themes" data-scheme="light" role="group" aria-labelledby="light-themes"></div>
      </fieldset>
      ${accentField("accent", timer ? "Focus" : "Accent")}
      ${timer ? accentField("breakColor", "Breaks") : '<p class="settings-note" hidden>Accent adjusted for readability.</p>'}
      <fieldset class="settings-field">
        <legend>Background</legend>
        <div class="settings-choices">
          <label><input type="radio" name="background" value="plain" /><span class="settings-chip">Plain</span></label>
          <label><input type="radio" name="background" value="tint" /><span class="settings-chip">Tinted</span></label>
        </div>
      </fieldset>`;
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
    const note = fields.querySelector(".settings-note");
    if (note) note.hidden = settings.accent === paint["--accent"];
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

  fields.addEventListener("input", ({ target }) => {
    const { name, value } = target;
    if (name === "theme") {
      const theme = THEMES[value];
      apply({ ...settings, theme: value, accent: theme.focus, breakColor: theme.break });
    } else {
      apply({ ...settings, [name]: name === "textSize" ? Number(value) : value });
    }
    const { theme, accent, breakColor, background, textSize } = settings;
    const colors = timer ? { focusColor: accent, breakColor } : { accent };
    saveSettings(key, { theme, ...colors, background, paint, ...(reading && { textSize }) });
  });

  apply(readSettings(key));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) apply(readSettings(key));
  });
  return { showControls, updateBrowserColor };
}
