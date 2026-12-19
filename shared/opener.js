/* ============================================================
   The opener pages (/cloud, /invest, /ipo and /downloads): each
   opens the sites in its .sites list. All but the first open in
   new tabs, in order, and then this tab becomes the first with
   location.replace, so typing souravas.com/cloud leaves exactly
   those tabs, and Back from the first skips this page. The list
   is read as this loads: it is written in the page's index.html,
   and the page's main.js only imports this, except on
   /downloads, whose main.js fills the list from the browser's
   storage and then imports this.

   A page may open tabs by itself only once its site is allowed
   pop-ups. Until then browsers block every one, and a click lets
   one through. So this tab leaves only after every other site
   has opened: while one is blocked, the page stays up, marks the
   ones that opened, says why, and offers a button that tries
   the rest again, one more per click while pop-ups stay blocked.

   A page that Chrome prerenders while the address is typed waits
   until it is really opened, so typing never opens the tabs.
   ============================================================ */

const [here, ...others] = document.querySelectorAll(".sites a");
const blocked = document.getElementById("blocked");
let waiting = others;
const retry = document.getElementById("retry");
for (const link of [here, ...others].filter(Boolean)) {
  link.dataset.initial = new URL(link.href).hostname.replace(/^(www|app)\./, "")[0].toUpperCase();
  link.dataset.state = link === here ? "This tab" : "Waiting";
}

const open = () => {
  // window.open only reports a blocked tab (null) without noopener,
  // so drop the opener by hand instead.
  waiting = waiting.filter((a) => {
    const tab = window.open(a.href, "_blank");
    if (!tab) return true;
    tab.opener = null;
    a.dataset.state = "Opened ✓";
    return false;
  });
  if (waiting.length) {
    blocked.hidden = false;
    retry.textContent = "Open remaining tabs (" + waiting.length + ")";
  }
  else location.replace(here.href);
};

retry.addEventListener("click", open);

if (here) {
  if (document.prerendering) document.addEventListener("prerenderingchange", open, { once: true });
  else open();
}
