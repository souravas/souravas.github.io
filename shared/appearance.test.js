import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { normalizeAppearance, themePaint } from "./appearance.js";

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
  const pages = ["start", "pomodoro", "fit", "code", "systemdesign"];
  const themes = ["nord", "gruvbox", "kanagawa", "dracula", "everforest"];
  const storage = new Map([["pomodoro", JSON.stringify({ mode: "break" })]]);
  const paints = pages.map((page, i) => {
    const settings = normalizeAppearance({ theme: themes[i], background: "tint" });
    const paint = themePaint(settings, page);
    storage.set(`${page}-settings`, JSON.stringify({ ...settings, paint }));
    return paint;
  });

  for (const [i, page] of pages.entries()) {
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
    if (page === "pomodoro") {
      assert.equal(root.dataset.mode, "break");
      assert.equal(root.dataset.bg, "tint");
    } else {
      assert.equal(meta.content, applied["--bg"]);
    }
  }
});
