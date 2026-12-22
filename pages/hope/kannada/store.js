/* ---------- Progress ----------
   What the page remembers, in this browser only (localStorage; there
   is no server, so a phone and a laptop each keep their own): every
   card's place in the review, and, for the Today screen, the lesson
   you are on, the lessons done and today's checklist. If storage is
   blocked, the page still works for the visit and forgets after. All
   of it can be saved as a file and restored from one (A copy, below),
   to keep it or to carry it to another browser.

   The review is Leitner boxes. A card in box n comes back INTERVALS[n]
   days after it was last right; a miss sends it back to box 1, due
   tomorrow. Box 0 holds a lesson's cards that no quiz has asked yet,
   in lesson order, and the review lets NEW_PER_DAY of them in a day,
   so a long lesson trickles in rather than landing all at once. */

import { LAST_LESSON } from "./lessons.js";

const KEY = "kannada";
const INTERVALS = [0, 1, 3, 7, 14, 30, 60];
const TOP = INTERVALS.length - 1;
export const NEW_PER_DAY = 12;

const fresh = () => ({ v: 1, cards: {} });

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (data?.v === 1 && data.cards && typeof data.cards === "object") return data;
  } catch {
    // Blocked or broken storage: start clean.
  }
  return fresh();
}

let state = read();
const listeners = new Set();

export const progress = () => state;

export function resetProgress() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    return false;
  }
  state = fresh();
  for (const listener of listeners) listener();
  return true;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Full or blocked: keep going without it.
  }
  for (const listener of listeners) listener();
}

// Run a function whenever the progress changes, here or in another tab.
export function onProgress(listener) {
  listeners.add(listener);
}

// Months of review live in this storage, and a browser short of space
// may clear it. Ask it not to, once a visit, when there is something to
// lose: after a quiz or a lesson done. Some browsers ask the reader.
let asked = false;
function keep() {
  if (asked) return;
  asked = true;
  globalThis.navigator?.storage?.persist?.().catch(() => {});
}

addEventListener("storage", (e) => {
  if (e.key !== KEY) return;
  state = read();
  for (const listener of listeners) listener();
});

// Today as a day number, by the local clock, so a day turns at midnight.
export function today() {
  const now = new Date();
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

// How many waiting cards the review may still let in today.
function allowance(day) {
  const [on, count] = state.introduced ?? [];
  return Math.max(0, NEW_PER_DAY - (on === day ? count : 0));
}

/* The cards due today, oldest first, then the waiting ones it lets in.
   byId: the cards file's map, so a card the note no longer has is
   skipped. Each comes with its box, which picks how it is asked. */
export function dueCards(byId) {
  const day = today();
  const due = [];
  const waiting = [];
  for (const [id, [box, on]] of Object.entries(state.cards)) {
    const card = byId.get(id);
    if (!card) continue;
    // A waiting card is let in from the day after its lesson's quiz.
    if (box === 0) {
      if (on < day) waiting.push({ card, box, on });
    } else if (on <= day) due.push({ card, box, on });
  }
  due.sort((a, b) => a.on - b.on || a.box - b.box || a.card.lesson - b.card.lesson);
  waiting.sort((a, b) => a.card.lesson - b.card.lesson || a.on - b.on);
  return [...due, ...waiting.slice(0, allowance(day))];
}

/* Move each answered card. A card new to the review starts in box 1,
   due tomorrow, right or wrong. A miss goes back to box 1. A right
   answer moves a due card up a box; one that was not due yet keeps its
   day, so a quiz taken again early does not rush the schedule. */
export function schedule(results) {
  const day = today();
  for (const { card, correct } of results) {
    const entry = state.cards[card.id];
    if (!entry || entry[0] === 0) {
      if (entry) {
        const [on, count] = state.introduced ?? [];
        state.introduced = [day, (on === day ? count : 0) + 1];
      }
      state.cards[card.id] = [1, day + 1];
    } else if (!correct) {
      state.cards[card.id] = [1, day + 1];
    } else if (entry[1] <= day) {
      const box = Math.min(entry[0] + 1, TOP);
      state.cards[card.id] = [box, day + INTERVALS[box]];
    }
  }
  save();
  keep();
}

// A lesson's cards join the review, waiting in box 0, unless already in.
export function enter(cards) {
  const day = today();
  let added = 0;
  for (const card of cards) {
    if (state.cards[card.id]) continue;
    state.cards[card.id] = [0, day];
    added++;
  }
  if (added) save();
}

/* ---------- The day ----------
   The Today screen's memory: the lesson you are on (the first not yet
   done, in order), when each lesson was done, today's checklist for
   the lesson in hand, the day the review was last seen through, the
   days anything was done (for the streak), and which view was last
   open. */

export { LAST_LESSON };

export const currentLesson = () => Math.min(state.lesson ?? 1, LAST_LESSON + 1);
export const doneLessons = () => state.done ?? {};

function markActive() {
  const day = today();
  const days = state.active ?? [];
  if (!days.includes(day)) state.active = [...days, day].slice(-120);
}

// Days in a row with something done, up to today (or yesterday, so a
// streak still shows in the morning before anything is done).
export function streak() {
  const days = new Set(state.active ?? []);
  let day = today();
  if (!days.has(day)) day -= 1;
  let count = 0;
  while (days.has(day)) {
    count++;
    day--;
  }
  return count;
}

// A lesson done moves you past it, unless you were already past it.
export function markDone(n) {
  state.done = { ...doneLessons(), [n]: today() };
  if (currentLesson() <= n) state.lesson = n + 1;
  markActive();
  save();
  keep();
}

// Today's ticks, lesson by lesson (a quiz taken on another lesson ticks
// that one): a new day starts clean.
export function steps(lesson) {
  const t = state.today;
  return (t?.day === today() && t.lessons?.[lesson]) || {};
}

export function setStep(lesson, step, on) {
  const day = today();
  if (state.today?.day !== day || !state.today.lessons) state.today = { day, lessons: {} };
  state.today.lessons[lesson] = { ...state.today.lessons[lesson], [step]: on };
  if (on) markActive();
  save();
}

export const reviewedToday = () => state.reviewed === today();

// A run of the review seen through. The day's review is done only when
// nothing is left due: a run of thirty with more behind it counts as
// work done today, for the streak, and no more.
export function markReviewed(all = true) {
  if (all) state.reviewed = today();
  markActive();
  save();
}

// Going on to the next lesson on the day one was done.
export const aheadToday = () => state.ahead === today();

export function goAhead() {
  state.ahead = today();
  save();
}

// "today" (the default) or "note", the whole note.
export const lastView = () => (state.view === "note" ? "note" : "today");

export function setView(view) {
  if (state.view === view) return;
  state.view = view;
  save();
}

// Start here shows until you start: its button, a lesson done or a card
// in review all count.
export const started = () => Boolean(state.started) || Object.keys(state.done ?? {}).length > 0 || Object.keys(state.cards).length > 0;

export function markStarted() {
  state.started = true;
  save();
}

/* ---------- A copy ----------
   Everything above as text, for a file (backup.js): to keep, or to
   carry to another browser, since each keeps its own. Reading one back
   takes only what this page writes, each field checked, so a file
   that was edited, cut short or never a copy at all cannot leave the
   page with progress it trips over. */

const KIND = "spoken-kannada-progress";
const LEGACY_KIND = "kannada-gottilla-progress";

export const snapshot = () => JSON.stringify({ kind: KIND, saved: new Date().toISOString(), progress: state });

const whole = (n) => Number.isInteger(n) && n >= 0;
const record = (o) => o !== null && typeof o === "object" && !Array.isArray(o);

// The entries of an object that pass, as a new object.
const pick = (o, ok) => Object.fromEntries(Object.entries(record(o) ? o : {}).filter(ok));

function clean(data) {
  if (!record(data) || data.v !== 1 || !record(data.cards)) return null;
  const out = fresh();
  out.cards = pick(data.cards, ([id, entry]) => /^[0-9a-f]{10}$/.test(id) && Array.isArray(entry) && entry.length === 2 && whole(entry[0]) && entry[0] <= TOP && whole(entry[1]));
  if (whole(data.lesson) && data.lesson >= 1 && data.lesson <= LAST_LESSON + 1) out.lesson = data.lesson;
  const done = pick(data.done, ([n, day]) => /^\d+$/.test(n) && Number(n) >= 1 && Number(n) <= LAST_LESSON && whole(day));
  if (Object.keys(done).length) out.done = done;
  if (record(data.today) && whole(data.today.day)) {
    const lessons = pick(data.today.lessons, ([n, ticks]) => /^\d+$/.test(n) && record(ticks));
    for (const n of Object.keys(lessons)) lessons[n] = pick(lessons[n], ([, on]) => typeof on === "boolean");
    out.today = { day: data.today.day, lessons };
  }
  for (const key of ["reviewed", "ahead"]) if (whole(data[key])) out[key] = data[key];
  if (Array.isArray(data.active)) out.active = data.active.filter(whole).slice(-120);
  if (Array.isArray(data.introduced) && data.introduced.length === 2 && data.introduced.every(whole)) out.introduced = [...data.introduced];
  if (data.view === "note" || data.view === "today") out.view = data.view;
  if (data.started === true) out.started = true;
  return out;
}

// What a saved file holds, { saved, progress }, or null if it is not one.
export function readSnapshot(text) {
  try {
    const file = JSON.parse(text);
    const kind = file?.kind;
    const progress = kind === KIND || kind === LEGACY_KIND ? clean(file.progress) : null;
    return progress && { saved: typeof file.saved === "string" ? file.saved : "", progress };
  } catch {
    return null;
  }
}

// The lesson some progress is on and how many cards it has in review,
// for saying what a restore would replace with what.
export const summary = (p = state) => ({
  lesson: Math.min(p.lesson ?? 1, LAST_LESSON + 1),
  cards: Object.keys(p.cards).length,
});

// Put a read copy in place of what is here. False if this browser is
// not keeping progress at all, so the copy lasts only for the visit.
export function restore(progress) {
  state = progress;
  save();
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}
