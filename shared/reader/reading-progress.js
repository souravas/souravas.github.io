// Remove just the saved position. Bookmarks and highlights live separately.
export const READING_KEY = "learn-reading";

export function resetReading(path, title) {
  if (!confirm(`Reset reading progress for “${title}” in this browser? Your bookmarks and highlights will stay.`)) return false;
  try {
    const places = JSON.parse(localStorage.getItem(READING_KEY)) ?? {};
    if (Object.hasOwn(places, path)) {
      delete places[path];
      localStorage.setItem(READING_KEY, JSON.stringify(places));
    }
    return true;
  } catch {
    alert("This browser couldn’t reset your reading progress.");
    return false;
  }
}

export function initProgressResets() {
  const menus = document.querySelectorAll(".progress-menu");
  document.addEventListener("click", event => {
    for (const menu of menus) {
      if (!menu.contains(event.target)) menu.open = false;
    }
  });
  for (const menu of menus) {
    const button = menu.querySelector(".reset-progress");
    menu.onkeydown = event => {
      if (event.key !== "Escape" || !menu.open) return;
      menu.open = false;
      menu.querySelector("summary").focus();
    };
    menu.onfocusout = event => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    };
    const card = button.closest("li, #continue");
    const link = card.querySelector("a");
    button.onclick = () => {
      if (!resetReading(link.pathname, link.querySelector("h2, h3").textContent)) return;
      menu.open = false;
      // Storage events reach other tabs only. Refresh this page as well.
      dispatchEvent(new Event("readingreset"));
      (card.hidden ? document.querySelector(".resources a") : link).focus();
    };
  }
}
