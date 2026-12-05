import "../../../shared/theme-dialog.js";
const checkboxes = document.querySelectorAll('.checklist input');
const clearButton = document.querySelector('.clear-checklist');
const storagePrefix = 'fit-workout-';
let previousDay;
let resetTimer;

function restoreChecklist() {
  const now = new Date();
  const today = now.toDateString();
  for (const checkbox of checkboxes) {
    try {
      checkbox.checked = localStorage.getItem(storagePrefix + checkbox.name) === today;
    } catch {
      // Keep the checklist usable when the browser disables storage.
      if (previousDay !== today) checkbox.checked = false;
    }
  }
  previousDay = today;

  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  clearTimeout(resetTimer);
  resetTimer = setTimeout(restoreChecklist, midnight - now);
}

for (const checkbox of checkboxes) {
  checkbox.addEventListener('change', () => {
    const key = storagePrefix + checkbox.name;
    try {
      if (checkbox.checked) localStorage.setItem(key, new Date().toDateString());
      else localStorage.removeItem(key);
    } catch {
      // Checking an item still works for this visit.
    }
  });
}

restoreChecklist();
clearButton.addEventListener('click', () => {
  for (const checkbox of checkboxes) checkbox.checked = false;
  try {
    for (const checkbox of checkboxes) {
      localStorage.removeItem(storagePrefix + checkbox.name);
    }
  } catch {
    // The checkboxes still clear for this visit.
  }
});
clearButton.hidden = false;

window.addEventListener('pageshow', restoreChecklist);
window.addEventListener('focus', restoreChecklist);
document.addEventListener('visibilitychange', restoreChecklist);
window.addEventListener('storage', ({ key }) => {
  if (key === null || key.startsWith(storagePrefix)) restoreChecklist();
});
