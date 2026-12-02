import { initSearch } from "./document-search.js";

/* ---------- How long the page is ----------
   A section off screen is skipped (content-visibility: auto in document-reader.css),
   and takes the height it is given until it has been laid out. code/render.js
   estimates each, in the 840px column (data-h) and on a 375px phone
   (data-h-narrow), so the scrollbar is about right from the start. A width
   in between takes a height in between: lines of text go as one over the
   measure, which is the width less the phone's 32px of sides, up to the
   600px or so where prose stops widening. */
(() => {
  const measure = Math.min(innerWidth - 32, 600);
  const toWide = Math.min(1, Math.max(0, (1 / 343 - 1 / measure) / (1 / 343 - 1 / 600)));
  for (const section of document.querySelectorAll(".sec[data-h]")) {
    const wide = Number(section.dataset.h);
    const narrow = Number(section.dataset.hNarrow ?? wide);
    section.style.containIntrinsicBlockSize = `auto ${Math.round(narrow + (wide - narrow) * toWide)}px`;
  }
})();

/* ---------- Where you are ----------
   The bar lights the document on screen, its button names the section on
   screen, and the sheet (the rail on the widest screens) lights that
   section. "On screen" is the last section above a line a third of the way
   down, worked out once a frame while the page scrolls. It measures the
   sections themselves and never what is inside them: asking where anything
   inside a skipped section sits makes the browser lay it out. */
(() => {
  const bar = document.querySelector(".bar");
  const strip = document.querySelector(".bar-links");
  const button = document.getElementById("jump-button");
  const jump = document.getElementById("jump");
  const label = document.getElementById("jump-label");
  if (!bar || !strip || !button || !jump || !label) return;

  const places = [...document.querySelectorAll(".doc, .sec")];
  const docLinks = new Map([...strip.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
  const sheetLinks = new Map([...jump.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
  const rail = matchMedia("(min-width: 1180px)");

  // Bring the lit section to the middle of the sheet or the rail, which
  // scroll by themselves. Never scrollIntoView, which may move the page.
  const centre = (link) => {
    if (link) jump.scrollTop = link.offsetTop - (jump.clientHeight - link.offsetHeight) / 2;
  };

  let place = null;
  let doc = null;
  const update = () => {
    const line = bar.offsetHeight + innerHeight / 3;
    let next = null;
    for (const candidate of places) {
      if (candidate.getBoundingClientRect().top > line) break;
      next = candidate;
    }
    const nextDoc = next?.closest(".doc") ?? null;
    if (nextDoc !== doc) {
      docLinks.get(doc?.dataset.id)?.removeAttribute("aria-current");
      doc = nextDoc;
      docLinks.get(doc?.dataset.id)?.setAttribute("aria-current", "true");
    }
    if (next !== place) {
      sheetLinks.get(place?.dataset.id)?.removeAttribute("aria-current");
      place = next;
      const link = sheetLinks.get(place?.dataset.id);
      link?.setAttribute("aria-current", "location");
      const name = link?.textContent ?? "Sections";
      button.textContent = name;
      button.setAttribute("aria-label", `Sections: ${name}`);
      label.textContent = name;
      if (rail.matches) centre(link);
    }
  };

  let queued = false;
  const soon = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  update();

  // A browser without popovers has no such state to ask about.
  const hide = () => {
    if (typeof jump.hidePopover === "function" && jump.matches(":popover-open")) jump.hidePopover();
  };

  jump.addEventListener("toggle", (e) => {
    if (e.newState === "open") centre(sheetLinks.get(place?.dataset.id));
  });
  // Picking a section closes the sheet on the way to it, and a window that
  // grows wide enough for the rail has no use for the sheet.
  jump.addEventListener("click", (e) => {
    if (e.target.closest("a")) hide();
  });
  rail.addEventListener("change", hide);
})();

/* ---------- Wide tables ----------
   A table wider than the column scrolls sideways (.table in reader.css),
   and a keyboard can scroll only what takes focus. So while a table
   overflows its box, the box is a named stop in the tab order, as a
   diagram is; a table that fits is not. A ResizeObserver hears of a table
   once it is laid out, which for one in a skipped section is when that
   comes on screen, so nothing off screen is laid out for this. */
(() => {
  const observer = new ResizeObserver((entries) => {
    for (const { target: table } of entries) {
      const box = table.parentElement;
      const wide = box.scrollWidth > box.clientWidth;
      if (wide === box.hasAttribute("tabindex")) continue;
      if (wide) {
        const topic = box.closest(".sec")?.querySelector("h3")?.textContent.trim();
        box.tabIndex = 0;
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", topic ? `Table in ${topic}` : "Table");
      } else {
        for (const name of ["tabindex", "role", "aria-label"]) box.removeAttribute(name);
      }
    }
  });
  for (const table of document.querySelectorAll(".table > table")) observer.observe(table);
})();

/* ---------- Coming back ----------
   A reload, or a phone bringing back a tab it put away, returns to the
   offset the page was at. But the sections read so far had been laid out
   at their real heights, and the new page starts them at estimates again,
   so the same offset can show another part of the page. So whenever
   scrolling stops, and as the page is put away, it notes its place in its
   history entry: the block at the top of the screen and how far into it.
   Loaded again on that entry, it lets the browser restore the offset and
   then goes to that block, unless the reader has already moved. Back and
   Forward within the page are left to the browser, whose offsets are
   right while the page stays loaded. Nothing is noted on the way out
   (pagehide): a reload has started by then, and drops it. */
(() => {
  const bar = document.querySelector(".bar");
  if (!bar) return;
  const places = [...document.querySelectorAll(".doc, .sec")];

  // The place at the top of the screen, as the section tracker finds it,
  // and the last of its blocks to start above that line. A document's
  // sections are places of their own. Only the place on screen is looked
  // into, so nothing skipped is laid out. Above the first place, the
  // browser's offset is right as it is.
  const here = () => {
    const top = bar.offsetHeight;
    let place = null;
    for (const candidate of places) {
      if (candidate.getBoundingClientRect().top > top) break;
      place = candidate;
    }
    if (!place) return null;
    let child = -1;
    for (const [i, el] of [...place.children].entries()) {
      if (el.matches(".sec") || el.getBoundingClientRect().top > top) break;
      child = i;
    }
    const block = child < 0 ? place : place.children[child];
    return { place: place.dataset.id, child, offset: Math.round(top - block.getBoundingClientRect().top) };
  };

  // Safari refuses more than 100 history changes in 10 seconds; a note
  // half a second after scrolling stops stays far below that.
  const note = () => {
    const reading = here();
    const was = history.state?.reading;
    if (reading?.place === was?.place && reading?.child === was?.child && reading?.offset === was?.offset) return;
    try {
      history.replaceState({ ...history.state, reading }, "");
    } catch {}
  };
  let timer;
  addEventListener("scroll", () => {
    clearTimeout(timer);
    timer = setTimeout(note, 500);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    clearTimeout(timer);
    note();
  });

  const saved = history.state?.reading;
  if (!saved) return;
  let moved = false;
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    addEventListener(type, () => { moved = true; }, { once: true, passive: true });
  }
  const back = () => {
    const place = places.find((candidate) => candidate.dataset.id === saved.place);
    const block = place && (saved.child < 0 ? place : place.children[saved.child]);
    if (block && !moved) scrollTo(0, scrollY + block.getBoundingClientRect().top - bar.offsetHeight + saved.offset);
  };
  // Laying out the section can move it, so look again a frame later.
  const settle = () => {
    back();
    requestAnimationFrame(() => requestAnimationFrame(back));
  };
  if (document.readyState === "complete") settle();
  else addEventListener("load", settle, { once: true });
})();

/* ---------- Cover ----------
   Reading a template is not knowing it. Cover hides the code and keeps
   the comments, which say what each line is for, so you can write it from
   them and then check. Nothing moves. A tap shows a line that has its own
   comment, and otherwise the whole snippet, the lines up to a blank line
   before something unindented; another tap hides it. Turning Cover off
   shows them all. Without JS the button stays hidden. */
(() => {
  const toggle = document.getElementById("cover");
  if (!toggle || !document.querySelector(".py")) return;
  toggle.hidden = false;

  const isBlank = (line) => !line.textContent.trim();
  const isTop = (line) => !line.querySelector(".w");

  const snippet = (line) => {
    const lines = [...line.parentElement.children];
    const at = lines.indexOf(line);
    let from = at;
    let to = at;
    while (from > 0 && !(isBlank(lines[from - 1]) && isTop(lines[from]))) from--;
    while (to < lines.length - 1 && !(isBlank(lines[to + 1]) && (to + 2 >= lines.length || isTop(lines[to + 2])))) to++;
    return lines.slice(from, to + 1);
  };

  toggle.addEventListener("click", () => {
    const on = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", String(on));
    document.body.classList.toggle("is-covering", on);
    if (!on) for (const line of document.querySelectorAll(".l.is-shown")) line.classList.remove("is-shown");
  });

  document.addEventListener("click", (e) => {
    if (!document.body.classList.contains("is-covering") || e.target.closest("a, button")) return;
    const line = e.target.closest(".py .l");
    if (!line) return;
    const show = !line.classList.contains("is-shown");
    for (const each of line.querySelector(".t") ? [line] : snippet(line)) each.classList.toggle("is-shown", show);
  });
})();

/* ---------- Copy ----------
   Where a pointer can hover, a code block offers its text. A block's text
   is its source, line for line (see render.js). Phones go without. */
(() => {
  if (!matchMedia("(hover: hover)").matches || !navigator.clipboard) return;
  for (const block of document.querySelectorAll(".code")) {
    const button = document.createElement("button");
    button.className = "copy";
    button.type = "button";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy this code");
    let timer;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(block.querySelector("code").textContent.replace(/\n$/, ""));
        button.textContent = "Copied";
      } catch {
        button.textContent = "Not copied";
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = "Copy";
      }, 1400);
    });
    block.append(button);
  }
})();

/* ---------- Search ----------
   A result goes to its line, in the middle of the screen, or a heading or
   a diagram to the top of it, and lights it for a moment. Back returns to
   where you were. */
const FLASH_MS = 1600;

function jumpTo(el, anchor, toTop) {
  history.pushState(null, "", `#${anchor}`);
  const details = el.closest("details");
  if (details) details.open = true;
  const place = () => el.scrollIntoView({ block: toTop ? "start" : "center" });
  place();
  // Laying out the section can move it, so look again once that is done.
  requestAnimationFrame(() => requestAnimationFrame(place));
  el.classList.add("is-found");
  setTimeout(() => el.classList.remove("is-found"), FLASH_MS);
}

initSearch({ onJump: jumpTo });
