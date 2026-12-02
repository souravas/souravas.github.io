import "./style.css";
import { colophon, countUp, mobileNav, scrollState } from "../shared/portfolio/page.js";

// The theme switch, footer, contact form and the rest every design has
// come from shared/portfolio/page.js; this is what Editorial adds.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;
const idle = window.requestIdleCallback || ((cb) => setTimeout(() => cb({ timeRemaining: () => 0 }), 1));

mobileNav({ links: ".nav-links", query: "(max-width: 820px)" });
scrollState({ header: ".site-header", progress: ".scroll-progress span", links: ".nav-links", backToTopAfter: 300 });
countUp(".metric", { duration: 900 });

/* ---------- Tile spotlight (per tile, no scroll listener) ---------- */
idle(() => {
  if (!finePointer || reduceMotion) return;
  document.querySelectorAll(".tile").forEach((tile) => {
    let rect = null;
    let frame = 0;
    let lx = 0, ly = 0;
    const apply = () => {
      frame = 0;
      tile.style.setProperty("--mx", `${lx}px`);
      tile.style.setProperty("--my", `${ly}px`);
    };
    tile.addEventListener("pointerenter", () => { rect = tile.getBoundingClientRect(); });
    tile.addEventListener("pointermove", (e) => {
      if (!rect) rect = tile.getBoundingClientRect();
      lx = e.clientX - rect.left;
      ly = e.clientY - rect.top;
      if (!frame) frame = requestAnimationFrame(apply);
    }, { passive: true });
    tile.addEventListener("pointerleave", () => {
      rect = null;
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
    });
  });
});

/* ---------- Magnetic buttons ---------- */
idle(() => {
  if (!finePointer || reduceMotion) return;
  const strength = 14;
  const lift = 2; // matches CSS .btn:hover { transform: translateY(-2px) }

  document.querySelectorAll(".magnetic").forEach((btn) => {
    let frame = 0;
    let tx = 0, ty = 0;
    const apply = () => {
      frame = 0;
      btn.style.transform = `translate(${tx}px, ${ty - lift}px)`;
    };
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * strength;
      ty = ((e.clientY - r.top) / r.height - 0.5) * strength;
      if (!frame) frame = requestAnimationFrame(apply);
    });
    btn.addEventListener("pointerleave", () => {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      btn.style.transform = "";
    });
  });
});

/* ---------- Hero card tilt ---------- */
idle(() => {
  if (!finePointer || reduceMotion) return;
  const card = document.querySelector(".hero-card");
  if (!card) return;

  let frame = 0;
  let rx = 0, ry = 0;
  const apply = () => {
    frame = 0;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rx = +(-py * 4).toFixed(2);
    ry = +(px * 6).toFixed(2);
    if (!frame) frame = requestAnimationFrame(apply);
  });
  card.addEventListener("pointerleave", () => {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    card.style.transform = "";
  });
});

colophon("sourav", "backend engineer — thanks for peeking under the hood.", { bg: "#b8b1ff", fg: "#08090c" });
