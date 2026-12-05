// /quotes: the controls around the day's quote, which today.js (inlined
// in the page by the quotes-note plugin) has already put on the stage,
// and which hands over the collection and its helpers as self.quotes.
//
// Another, Space or → shows a quote picked at random from the pool, the
// section chosen in the picker or every quote; on a touch screen a tap
// on the quote does too. ← steps back through the quotes this visit has
// shown. The keys act only while the stage is in view, so they scroll
// the list below as usual. Today brings back the day's quote of the
// pool. Choosing a section shows its quote of the day, and the choice is
// saved under "quotes" (by name, so it survives a reordered note) for
// the next visit. A day's quote still on screen at midnight gives way to
// the next day's. Every quote, by section, is in the list at the foot.
import "../../../shared/theme-dialog.js";

const { sections, quotes, dayOf, pool, ofDay, paint } = self.quotes;
const stage = document.getElementById("stage");
const select = document.getElementById("section");
const todayButton = document.getElementById("today");
const anotherButton = document.getElementById("another");

let section = self.quotes.section;
let day = self.quotes.day;
// The quotes this visit has shown, and which of them is on the stage.
let trail = [self.quotes.shown];
let at = 0;

const todays = () => ofDay(pool(section), day);

function show() {
  const today = trail[at] === todays();
  paint(trail[at], today);
  todayButton.disabled = today;
}

function go(index) {
  trail = [...trail.slice(0, at + 1), index];
  at = trail.length - 1;
  show();
}

function another() {
  const others = pool(section).filter((index) => index !== trail[at]);
  if (others.length) go(others[Math.floor(Math.random() * others.length)]);
}

function back() {
  if (at === 0) return;
  at--;
  show();
}

anotherButton.addEventListener("click", another);
todayButton.addEventListener("click", () => go(todays()));

select.addEventListener("change", () => {
  section = select.value === "" ? -1 : Number(select.value);
  try {
    if (section < 0) localStorage.removeItem("quotes");
    else localStorage.setItem("quotes", JSON.stringify({ section: sections[section] }));
  } catch {
    // The section still holds for this visit.
  }
  trail = [todays()];
  at = 0;
  show();
});

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest?.("a, button, input, select, summary, textarea, dialog")) return;
  if (stage.getBoundingClientRect().bottom <= 0) return;
  if (event.key === " " || event.key === "ArrowRight") {
    event.preventDefault();
    another();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    back();
  }
});

// A tap, not a click: a mouse on the quote is there to select its words.
let pointer = "";
stage.addEventListener("pointerdown", (event) => {
  pointer = event.pointerType;
});
stage.addEventListener("click", () => {
  if (pointer === "touch" && getSelection().isCollapsed) another();
});

let midnight;
function checkDay() {
  const now = new Date();
  const next = dayOf(now);
  if (next !== day) {
    const wasToday = trail[at] === todays();
    day = next;
    if (wasToday) {
      trail = [todays()];
      at = 0;
    }
    show();
  }
  clearTimeout(midnight);
  midnight = setTimeout(checkDay, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now);
}

show();
checkDay();
window.addEventListener("pageshow", checkDay);
document.addEventListener("visibilitychange", checkDay);

// Every quote, by section, for reading through or finding one.
const all = document.getElementById("all");
all.append(...sections.map((name, s) => {
  const part = document.createElement("section");
  const heading = document.createElement("h2");
  const count = document.createElement("span");
  const list = document.createElement("ul");
  count.className = "count";
  count.textContent = pool(s).length;
  heading.append(name, " ", count);
  list.setAttribute("role", "list");
  list.append(...pool(s).map((index) => {
    const [words, by] = quotes[index];
    const item = document.createElement("li");
    const quote = document.createElement("blockquote");
    const text = document.createElement("p");
    const who = document.createElement("p");
    text.textContent = words;
    who.className = "by";
    who.textContent = by;
    quote.append(text);
    item.append(quote, who);
    return item;
  }));
  part.append(heading, list);
  return part;
}));

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/quotes" }).catch(() => {});
}
