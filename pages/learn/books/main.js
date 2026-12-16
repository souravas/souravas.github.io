import "../../../shared/theme-dialog.js";
import { durationLabel, matches, normalize, progress, searchTerms } from "./library.js";

const byId = (id) => document.getElementById(id);
const recent = byId("recent");
const query = byId("query");
const category = byId("category");
const duration = byId("duration");
const buttons = [...document.querySelectorAll("[data-status]")];
const reading = byId("reading");
const clear = byId("clear");
let status = "";

const books = [...document.querySelectorAll("#results li")].map((row) => ({
  row,
  path: row.querySelector("a").getAttribute("href"),
  category: row.dataset.category,
  minutes: Number(row.dataset.minutes),
  author: normalize(row.querySelector(".byline").textContent),
  text: normalize(row.textContent + " " + row.dataset.topics),
}));

function filter() {
  const terms = searchTerms(query.value, books);
  const filters = { terms, status, category: category.value, duration: duration.value };
  let count = 0;
  for (const book of books) {
    book.row.hidden = !matches(book, filters);
    if (!book.row.hidden) count++;
  }
  for (const button of buttons) button.setAttribute("aria-pressed", button.dataset.status === status);
  const active = Boolean(query.value || status || category.value || duration.value);
  clear.hidden = !active;
  if (recent) recent.hidden = active;
  reading.hidden = active || !reading.querySelector("li");
  byId("empty").hidden = count > 0;
  byId("count").textContent = active ? `${count} of ${books.length}` : String(count);
}

function change(event) {
  filter();
  if (event?.target !== query && byId("catalog").getBoundingClientRect().top < 0) {
    byId("catalog").scrollIntoView();
  }
  // Keep filters when returning from the reader, including a full reload.
  const url = new URL(location.href);
  url.hash = "";
  for (const [key, value] of Object.entries({ q: query.value, status, category: category.value, time: duration.value })) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, "", url);
}

function restore() {
  const params = new URLSearchParams(location.search);
  query.value = params.get("q") || "";
  status = buttons.find((button) => button.dataset.status === params.get("status"))?.dataset.status || "";
  // Older category links and the reader footer use /books/#social, etc.
  category.value = location.hash.slice(1) || params.get("category") || "";
  duration.value = params.get("time") || "";
  for (const select of [category, duration]) if (select.selectedIndex < 0) select.selectedIndex = 0;
  filter();
}

function refresh() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem("learn-reading")); } catch {}
  const stats = progress(books, saved);
  for (const book of books) book.row.querySelector(".progress").textContent = book.label;
  byId("finished").textContent = stats.completed;
  byId("estimate").textContent = durationLabel(stats.minutes);
  for (const stat of document.querySelectorAll(".stats span")) stat.hidden = false;
  const cards = stats.reading.slice(0, 3).map(({ book, place }) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = book.path;
    const title = book.row.querySelector("h3").cloneNode(true);
    const detail = document.createElement("p");
    detail.textContent = [book.label, place.section].filter(Boolean).join(" · ");
    const bar = document.createElement("progress");
    bar.max = 100;
    bar.value = place.percent;
    bar.setAttribute("aria-label", title.textContent);
    link.append(title, detail, bar);
    item.append(link);
    return item;
  });
  reading.querySelector("ul").replaceChildren(...cards);
  filter();
}

if (books.length) {
  document.querySelector(".search").hidden = false;
  document.querySelector(".filters").hidden = false;
  refresh();
  restore();
  query.addEventListener("input", change);
  category.addEventListener("change", change);
  duration.addEventListener("change", change);
  for (const button of buttons) button.addEventListener("click", () => {
    status = button.dataset.status;
    change();
  });
  clear.addEventListener("click", () => {
    query.value = category.value = duration.value = status = "";
    change();
    query.focus();
  });
  addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.target === query || byId("settings").open) return;
    event.preventDefault();
    query.focus();
  });
  addEventListener("pageshow", (event) => {
    if (event.persisted) refresh();
  });
  addEventListener("hashchange", restore);
  addEventListener("storage", (event) => {
    if (event.key === "learn-reading" || event.key === null) refresh();
  });
}

if (recent) {
  const rail = recent.querySelector("ul");
  const controls = recent.querySelector(".controls");
  const [prev, next] = controls.children;
  function update() {
    controls.hidden = rail.scrollWidth <= rail.clientWidth;
    prev.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
  }
  for (const button of [prev, next]) button.addEventListener("click", () => {
    rail.scrollBy({ left: rail.clientWidth * (button === prev ? -1 : 1) });
  });
  rail.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(rail);
  update();
}
