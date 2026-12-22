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
// the next day's. The searchable directory below has its own selection.
import "../../../shared/appearance/theme-dialog.js";
import { directory, createSearch } from "./browse.js";

const { sections, quotes, dayOf, pool, ofDay, paint } = self.quotes;
const stage = document.getElementById("stage");
const select = document.getElementById("section");
const todayButton = document.getElementById("today");
const anotherButton = document.getElementById("another");

const daily = document.getElementById("daily");
const exit = document.getElementById("exit-display");
function savedFavorites() {
  try {
    const list = JSON.parse(localStorage.getItem("favorite-quotes"));
    return new Set(Array.isArray(list) ? list : []);
  } catch { return new Set(); }
}
let favorites = savedFavorites();
let temporary = false;
const favoriteView = () => location.hash === "#favorites";

function actions([words, by], featured = false) {
  const row = document.createElement("div");
  row.className = "quote-actions";
  const text = words + " — " + by;
  function action(name, handle) {
    const button = document.createElement("button");
    button.className = "tool";
    button.textContent = name;
    button.onclick = handle;
    row.append(button);
    return button;
  }
  const saved = favorites.has(words);
  const star = action(saved ? "★ Saved" : "☆ Save", () => {
    if (!temporary) favorites = savedFavorites();
    if (saved) favorites.delete(words);
    else favorites.add(words);
    try { localStorage.setItem("favorite-quotes", JSON.stringify([...favorites])); }
    catch {
      temporary = true;
      document.getElementById("quote-status").textContent = "Favorites are available for this visit only.";
    }
    if (favoriteView()) {
      const index = [...results.children].indexOf(row.closest("li"));
      refresh(true);
      (results.children[index]?.querySelector("button") ?? results.lastElementChild?.querySelector("button") ?? title).focus();
    }
    else {
      const replacement = actions([words, by], featured);
      row.replaceWith(replacement);
      replacement.firstElementChild.focus({ preventScroll:true });
    }
  });
  star.setAttribute("aria-pressed", String(saved));
  const copy = action("Copy", async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; }
    catch { copy.textContent = "Copy failed"; }
    setTimeout(() => copy.textContent = "Copy", 1600);
  });
  if (navigator.share) action("Share", async () => {
    try { await navigator.share({ text }); } catch {}
  });
  if (featured) action("Fullscreen", async () => {
    document.getElementById("more-options").hidePopover();
    daily.classList.add("display-mode");
    exit.hidden = false;
    try { await daily.requestFullscreen(); } catch {}
    exit.focus();
  });
  if (featured) {
    const extra = document.getElementById("more-options");
    extra.replaceChildren(...Array.from(row.children).slice(1));
  }
  return row;
}
function collapse() {
  daily.classList.remove("display-mode");
  exit.hidden = true;
  if (document.fullscreenElement === daily) document.exitFullscreen();
}
exit.onclick = collapse;
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) collapse(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") collapse(); });

let section = self.quotes.section;
let day = self.quotes.day;
// The quotes this visit has shown, and which of them is on the stage.
let trail = [self.quotes.shown];
let at = 0;

const todays = () => ofDay(pool(section), day);

function show() {
  const today = trail[at] === todays();
  paint(trail[at], today);
  if (daily.classList.contains("display-mode")) daily.scrollTop = 0;
  document.getElementById("quote-actions").replaceChildren(actions(quotes[trail[at]], true));
  todayButton.hidden = today;
  anotherButton.disabled = pool(section).length < 2;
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
todayButton.addEventListener("click", () => {
  go(todays());
  anotherButton.focus({ preventScroll: true });
});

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
  const displaying = daily.classList.contains("display-mode");
  if (event.target.closest?.("a, button, input, select, textarea, dialog, #browse") &&
      !(displaying && ["ArrowLeft","ArrowRight"].includes(event.key))) return;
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

// Browsing never changes the saved pool for Today and Another.
const browse = document.getElementById("browse");
const title = document.getElementById("browse-title");
const count = document.getElementById("count");
const categories = document.getElementById("categories");
const search = document.getElementById("search");
const hint = search.placeholder;
const searchLabel = search.getAttribute("aria-label");
const directoryList = document.getElementById("directory");
const results = document.getElementById("results");
const empty = document.getElementById("empty");
const pages = document.getElementById("pages");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const position = document.getElementById("position");
const find = createSearch(sections, quotes);
const pageSize = 10;

let category = -1;
let matches = [];
let page = 0;
let opener;

function result([words, by, s]) {
  const item = document.createElement("li");
  const quote = document.createElement("blockquote");
  const who = document.createElement("p");
  quote.textContent = words;
  who.textContent = by;
  if (category < 0) {
    const source = document.createElement("span");
    source.textContent = ` · ${sections[s]}`;
    if (favoriteView()) who.append(source);
    else {
      const link = document.createElement("button");
      link.className = "source-link";
      link.textContent = sections[s];
      link.onclick = () => {
        category = s;
        search.value = "";
        opener = [...directoryList.querySelectorAll("button")].find(b => Number(b.dataset.category) === s);
        refresh();
        readFromTop();
      };
      who.append(" · ", link);
    }
  }
  item.append(quote, who, actions([words, by]));
  return item;
}

function showPage(number) {
  page = number;
  const start = page * pageSize;
  const end = Math.min(start + pageSize, matches.length);
  results.replaceChildren(...matches.slice(start, end).map(result));
  pages.hidden = matches.length <= pageSize;
  previous.disabled = page === 0;
  next.disabled = end === matches.length;
  position.textContent = `${start + 1}–${end} of ${matches.length}`;
}

function refresh(keepPage = false) {
  const browsing = !favoriteView() && category === -1 && !search.value.trim();
  title.textContent = favoriteView() ? "Favorites" : category < 0 ? "Browse" : sections[category];
  search.placeholder = category < 0 ? hint : "Search this category";
  search.setAttribute("aria-label", category < 0 ? searchLabel : "Search this category");
  categories.hidden = category < 0;
  directoryList.hidden = !browsing;
  results.hidden = browsing;
  matches = browsing ? [] : find(search.value, category);
  if (favoriteView()) matches = matches.filter(([words]) => favorites.has(words));
  const total = browsing ? quotes.length : matches.length;
  count.textContent = total === 1 ? "1 quote" : `${total} quotes`;
  empty.hidden = total > 0;
  const noFavorites = favoriteView() && !search.value.trim();
  document.getElementById("empty-message").textContent = noFavorites
    ? "Save a quote with the star to see it here." : "No quotes match this search.";
  document.getElementById("find-quotes").hidden = !noFavorites;
  document.getElementById("clear").hidden = noFavorites;
  showPage(keepPage ? Math.min(page, Math.max(0, Math.ceil(matches.length / pageSize) - 1)) : 0);
}

function readFromTop() {
  title.focus({ preventScroll: true });
  browse.scrollIntoView();
}

for (const [group, names] of directory(sections)) {
  const heading = document.createElement("h3");
  heading.textContent = group;
  const links = document.createElement("div");
  links.className = "categories";
  for (const name of names) {
    const s = sections.indexOf(name);
    const button = document.createElement("button");
    const size = document.createElement("span");
    button.type = "button";
    button.dataset.category = s;
    size.textContent = pool(s).length;
    const label = name.replace(/^(On|From) /, "");
    button.append(label[0].toUpperCase() + label.slice(1), size);
    button.addEventListener("click", () => {
      opener = button;
      category = s;
      refresh();
      readFromTop();
    });
    links.append(button);
  }
  directoryList.append(heading, links);
}

categories.addEventListener("click", () => {
  category = -1;
  search.value = "";
  refresh();
  (opener ?? search).focus({ preventScroll: true });
  (opener ?? search).scrollIntoView({ block: "center" });
});
search.addEventListener("input", () => {
  refresh();
  // A search started in the sticky header halfway down the directory
  // should still show the first match.
  if (browse.getBoundingClientRect().top < 0) browse.scrollIntoView();
});
document.getElementById("clear").addEventListener("click", () => {
  search.value = "";
  refresh();
  search.focus();
});
previous.addEventListener("click", () => {
  showPage(page - 1);
  readFromTop();
});
next.addEventListener("click", () => {
  showPage(page + 1);
  readFromTop();
});
function view() {
  const target = ["#favorites","#browse"].includes(location.hash) ? location.hash : "#daily";
  for (const link of document.querySelectorAll(".quote-tabs a")) {
    if (link.hash === target) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  if (target !== "#daily" && daily.classList.contains("display-mode")) collapse();
  daily.hidden = target !== "#daily";
  browse.hidden = !daily.hidden;
  category = -1;
  search.value = "";
  if (daily.hidden) refresh();
  else show();
  scrollTo(0,0);
}
function syncFavorites() {
  if (temporary) return;
  favorites = savedFavorites();
  if (daily.hidden) refresh(true);
  else show();
}
addEventListener("storage", e => { if (!e.key || e.key === "favorite-quotes") syncFavorites(); });
addEventListener("pageshow", e => { if (e.persisted) syncFavorites(); });
addEventListener("hashchange", view);
view();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { scope: "/quotes" }).catch(() => {});
}
