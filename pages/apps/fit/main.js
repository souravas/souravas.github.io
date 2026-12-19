import "../../../shared/theme-dialog.js";
import { localDate, week } from "../../../shared/week.js";
import { readSettings, saveSettings } from "../../../shared/appearance.js";

const boxes = [...document.querySelectorAll(".checklist input")];
const clear = document.querySelector(".clear-checklist");
const undo = document.getElementById("undo");
const toggle = document.getElementById("track-sets");
const meter = document.getElementById("workout-meter");
const prefix = "fit-workout-";
const historyKey = "fit-history";
let history = readSettings(historyKey);
let sets = {};
let snapshot;
let day;
let resetTimer;
let persistent = true;
const rows = new Map();
const showSets = () => document.querySelector(".checklist").classList.toggle("sets", toggle.checked);

for (const [index, box] of boxes.entries()) {
  box.onchange = () => {
    if (day !== localDate()) return restore();
    const buttons = rows.get(box);
    if (buttons) sets[box.name] = buttons.map(() => box.checked);
    update();
  };
  if (!index) continue;
  const li = box.closest("li");
  const count = parseInt(li.querySelector(".target").textContent, 10);
  const controls = document.createElement("div");
  controls.className = "set-row";
  const buttons = Array.from({ length: count }, (_, i) => {
    const button = document.createElement("button");
    button.className = "tool";
    button.textContent = "Set " + (i+1);
    button.onclick = () => {
      if (day !== localDate()) return restore();
      sets[box.name][i] = !sets[box.name][i];
      box.checked = sets[box.name].every(Boolean);
      update();
    };
    return button;
  });
  rows.set(box, buttons);
  const video = document.querySelector(`.video[data-exercise="${box.name}"]`);
  const link = document.createElement("a");
  link.href = video.href;
  link.className = "demo";
  link.textContent = "▶";
  link.setAttribute("aria-label", "Watch " + video.querySelector(".name").textContent);
  controls.append(...buttons);
  li.append(link, controls);
}

function paint() {
  let partial = false;
  for (const [box, buttons] of rows) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(sets[box.name][i])));
    box.indeterminate = !box.checked && sets[box.name].some(Boolean);
    partial ||= box.indeterminate;
  }
  const done = boxes.filter(b => b.checked).length;
  meter.max = boxes.length;
  meter.value = done;
  const label = done === boxes.length ? "Workout complete ✓" : done + " of " + boxes.length + " exercises";
  document.getElementById("completion").textContent = label;
  clear.disabled = !done && !partial;
  clear.hidden = false;
  undo.hidden = !snapshot;
  history[day] = done;
  const max = boxes.length;
  const list = document.querySelector(".week");
  const values = week(list, history, { max, describe: n => n + " exercises completed" });
  const total = values.filter(n => n === max).length;
  document.getElementById("weekly-summary").textContent = total + " complete workouts · " + max + " exercises per day";
  const log = document.getElementById("workout-history");
  const dates = Object.keys(history).filter(d => history[d] > 0).sort().reverse();
  log.replaceChildren(...dates.map(d => Object.assign(document.createElement("li"), { textContent:d + " · " + history[d] + "/" + max })));
  if (!dates.length) log.textContent = "Your first exercise will appear here.";
}

function update() {
  paint();
  try {
    for (const box of boxes) {
      if (box.checked) localStorage.setItem(prefix + box.name, new Date().toDateString());
      else localStorage.removeItem(prefix + box.name);
    }
    localStorage.setItem("fit-sets", JSON.stringify({ day, sets }));
    localStorage.setItem(historyKey, JSON.stringify(history));
  } catch { persistent = false; }
}

function restore() {
  const now = new Date();
  const changed = day !== localDate(now);
  if (changed) snapshot = null;
  day = localDate(now);
  const record = readSettings("fit-sets");
  if (persistent) history = readSettings(historyKey);
  if (persistent || changed) {
    for (const box of boxes) {
      try { box.checked = localStorage.getItem(prefix + box.name) === now.toDateString(); }
      catch { box.checked = false; }
      const parts = record.day === day && record.sets?.[box.name];
      if (rows.has(box)) sets[box.name] = rows.get(box).map((_,i) => box.checked || Boolean(parts?.[i]));
    }
  }
  paint();
  clearTimeout(resetTimer);
  const midnight = new Date(now);
  midnight.setHours(24,0,0,0);
  resetTimer = setTimeout(restore, midnight - now);
}

toggle.checked = readSettings("fit-options").sets === true;
showSets();
toggle.onchange = () => {
  showSets();
  saveSettings("fit-options", { sets:toggle.checked });
};
clear.onclick = () => {
  snapshot = { checks: boxes.map(b => b.checked), sets };
  sets = {};
  for (const box of boxes) {
    box.checked = false;
    if (rows.has(box)) sets[box.name] = rows.get(box).map(() => false);
  }
  update();
};
undo.onclick = () => {
  if (day !== localDate()) return restore();
  boxes.forEach((box,i) => {
    box.checked ||= snapshot.checks[i];
    if (!rows.has(box)) return;
    sets[box.name] = sets[box.name].map((done,j) => done || snapshot.sets[box.name][j]);
    box.checked = sets[box.name].every(Boolean);
  });
  snapshot = null;
  update();
};
restore();
addEventListener("pageshow", restore);
addEventListener("focus", restore);
document.addEventListener("visibilitychange", restore);
addEventListener("storage", e => {
  if (!e.key || e.key === "fit-options") {
    toggle.checked = readSettings("fit-options").sets === true;
    showSets();
  }
  if (!e.key || e.key.startsWith("fit-")) restore();
});