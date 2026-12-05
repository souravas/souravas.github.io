import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { blend, normalizeAppearance, themePaint } from "./appearance.js";
import { THEMES } from "./themes.js";

function contrast(a, b) {
  const luminance = (hex) => {
    const [r, g, b] = hex.slice(1).match(/../g).map((pair) => {
      const c = parseInt(pair, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return r * 0.2126 + g * 0.7152 + b * 0.0722;
  };
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

test("existing Start and Pomodoro choices keep their colours and background", () => {
  const start = normalizeAppearance({ theme: "nord", accent: "#AABBCC", background: "tint" });
  assert.equal(start.accent, "#aabbcc");
  assert.equal(start.background, "tint");
  const timer = normalizeAppearance({ theme: "nord", focusColor: "#AABBCC", breakColor: "#112233", background: "black" });
  assert.deepEqual(timer, { ...start, breakColor: "#112233", background: "plain" });
  assert.deepEqual(normalizeAppearance({ theme: "constructor", accent: "red" }), normalizeAppearance());
});

test("first paint restores only the current page's colours, including a Pomodoro break", () => {
  const script = readFileSync(new URL("./theme-head.js", import.meta.url), "utf8");
  const sources = {
    start: "launchers/start",
    pomodoro: "apps/pomodoro",
    fit: "apps/fit",
    code: "learn/code",
    systemdesign: "learn/systemdesign",
    kannada: "learn/kannada",
    learn: "learn/hub",
  };
  const pages = Object.keys(sources);
  const themes = ["nord", "paper", "glacier", "blossom", "aubergine", "kanagawa", "paper"];
  const storage = new Map([["pomodoro", JSON.stringify({ mode: "break" })]]);
  const paints = pages.map((page, i) => {
    const settings = normalizeAppearance({ theme: themes[i], background: "tint" });
    const paint = themePaint(settings, page);
    storage.set(`${page}-settings`, JSON.stringify({ ...settings, paint }));
    return paint;
  });

  for (const [i, page] of pages.entries()) {
    const html = readFileSync(new URL(`../pages/${sources[page]}/index.html`, import.meta.url), "utf8");
    assert.ok(html.includes(`data-appearance="${page}"`), page);
    assert.match(html, /<!--theme-head-->[\s\S]*?<link rel="stylesheet"/, page);
    const applied = {};
    const root = {
      dataset: { appearance: page },
      style: {
        setProperty(key, value) { applied[key] = value; },
        getPropertyValue(key) { return applied[key] ?? ""; },
      },
    };
    const meta = {};
    runInNewContext(script, {
      document: { documentElement: root, querySelector: () => meta },
      localStorage: { getItem: (key) => storage.get(key) ?? null },
    });
    assert.deepEqual(applied, paints[i], page);
    assert.equal(applied["--scheme"], THEMES[themes[i]].scheme ?? "dark");
    if (page === "pomodoro") {
      assert.equal(root.dataset.mode, "break");
      assert.equal(root.dataset.bg, "tint");
    } else {
      assert.equal(meta.content, applied["--bg"]);
    }
  }
});

test("Pomodoro's starting accents read on each palette and their tinted backgrounds", () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    for (const accent of [theme.focus, theme.break]) {
      assert.ok(contrast(accent, theme.bg) >= 4.5, name);
      assert.ok(contrast(accent, blend(accent, theme.bg, 0.12)) >= 4.5, name);
    }
  }
});

test("light and dark palettes keep readable accents and adjust low-contrast custom colours", () => {
  for (const [name, theme] of Object.entries(THEMES)) {
    for (const background of ["plain", "tint"]) {
      const ink = theme.scheme === "light" ? "#000000" : "#ffffff";
      for (const accent of [ink, theme.bg]) {
        const paint = themePaint(normalizeAppearance({ theme: name, accent, background }), "code");
        if (accent === ink) assert.equal(paint["--accent"], ink, name);
        for (const [foreground, surface] of [
          ["--accent", "--face-hover"], ["--legend", "--face-hover"],
          ["--literal", "--code-bg"], ["--comment", "--code-bg"], ["--muted", "--bg"],
        ]) {
          assert.ok(contrast(paint[foreground], paint[surface]) >= 4.5, name + " " + foreground);
        }
      }
    }
  }
});
