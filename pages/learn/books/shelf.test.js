import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { renderNotebook } from "../code/render.js";
import { categoryName, findBooks, frontMatter, renderLearnBooks, renderShelf } from "./shelf.js";

const note = (fields, body = "# The book in brief\n\nText.\n") =>
  `---\n${Object.entries(fields).map(([key, value]) => `${key}: ${value}`).join("\n")}\n---\n\n${body}`;
const TALK = { title: "Talk", author: "Alison Wood Brooks", year: "2025", summary: "How conversations work." };

// A shelf in a temporary folder: { "category/slug": note.md or null for none }.
function shelf(books, stub = true) {
  const dir = mkdtempSync(join(tmpdir(), "shelf-"));
  for (const [path, source] of Object.entries(books)) {
    mkdirSync(join(dir, path), { recursive: true });
    if (source !== null) writeFileSync(join(dir, path, "note.md"), source);
    if (stub) writeFileSync(join(dir, path, "index.html"), "<!-- stub -->\n");
  }
  return dir;
}

test("front matter gives the four fields, quotes stripped, CRLF or not", () => {
  const fields = frontMatter(note({ ...TALK, title: '"Talk: The Science"' }).replaceAll("\n", "\r\n"), "talk/note.md");
  assert.deepEqual(fields, { ...TALK, title: "Talk: The Science" });
});

test("front matter that is missing, incomplete, unknown or out of shape is refused", () => {
  assert.throws(() => frontMatter("# Talk\n", "a.md"), /must open with front matter/);
  assert.throws(() => frontMatter(note({ ...TALK, summary: "" }), "a.md"), /needs a "summary"/);
  assert.throws(() => frontMatter(note({ ...TALK, subtitle: "x" }), "a.md"), /unknown front matter field "subtitle"/);
  assert.throws(() => frontMatter(note({ ...TALK, year: "2025 (reprint)" }), "a.md"), /four-digit year/);
  assert.throws(() => frontMatter(note(TALK).replace("author:", "- author:"), "a.md"), /is not "key: value"/);
});

test("books are found by category and title, each at /books/<folder>/", () => {
  const dir = shelf({
    "social/talk": note(TALK),
    "social/platonic": note({ ...TALK, title: "Platonic", author: "Marisa G. Franco", year: "2022" }),
    "habits/atomic-habits": note({ ...TALK, title: "Atomic Habits", author: "James Clear", year: "2018" }),
    "habits/unfinished": null,
  });
  try {
    const books = findBooks(dir, "base");
    assert.deepEqual(books.map(({ category, title }) => `${category}: ${title}`), ["habits: Atomic Habits", "social: Platonic", "social: Talk"]);
    assert.deepEqual(books[2], { ...TALK, time: "1 min", category: "social", slug: "talk", route: "books/talk", dir: "base/social/talk" });
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("a book needs its stub, a folder name fit for a URL, and a route of its own", () => {
  const cases = [
    [shelf({ "social/talk": note(TALK) }, false), /has a note.md but no index.html/],
    [shelf({ "social/Talk": note(TALK) }), /a book folder is lowercase words/],
    [shelf({ "Social/talk": note(TALK) }), /a category folder is lowercase words/],
    [shelf({ "social/talk": note(TALK), "work/talk": note(TALK) }), /would both be \/books\/talk\//],
  ];
  for (const [dir, error] of cases) {
    try {
      assert.throws(() => findBooks(dir), error);
    } finally {
      rmSync(dir, { recursive: true });
    }
  }
});

test("the shelf groups books under their category, escaped", () => {
  const books = [
    { ...TALK, time: "2 hours", title: "Me & You", category: "personal-finance", slug: "me-and-you" },
    { ...TALK, time: "3½ hours", category: "social", slug: "talk" },
  ];
  const html = renderShelf(books);
  assert.match(html, /<h2 id="personal-finance">Personal Finance<\/h2>/);
  assert.match(html, /<a class="resource" href="\/books\/talk\/">/);
  assert.match(html, /<h3>Me &amp; You<\/h3>/);
  assert.match(html, /Alison Wood Brooks · 2025 · 3½ hours<span class="read" data-read="\/books\/talk\/"><\/span>/);
  assert.equal(categoryName("social"), "Social");
  assert.match(renderShelf([]), /No book summaries yet/);
});

test("/learn shows a card per category with up to three titles, or one for /books while it is empty", () => {
  const books = ["A", "B", "C", "D", "E"].map((title) => ({ ...TALK, title, category: "social", slug: title.toLowerCase() }));
  assert.match(renderLearnBooks(books), /href="\/books\/#social"[\s\S]*<h3>Social<\/h3>[\s\S]*<p>A, B, C and 2 more<\/p>/);
  assert.match(renderLearnBooks(books.slice(0, 3)), /<p>A, B and C<\/p>/);
  assert.match(renderLearnBooks(books.slice(0, 1)), /<p>A<\/p>/);
  assert.match(renderLearnBooks([]), /href="\/books\/"[\s\S]*All books/);
});

test("every book on the site has sound front matter and a note that renders", () => {
  const dir = fileURLToPath(new URL("./", import.meta.url));
  for (const book of findBooks(dir)) {
    const file = `${book.dir}/note.md`;
    const warnings = [];
    const source = readFileSync(join(dir, book.category, book.slug, "note.md"), "utf8");
    const page = renderNotebook(source, { file, warn: (message) => warnings.push(message) });
    assert.ok(page.html.length > 0, file);
    assert.deepEqual(warnings, [], file);
  }
});
