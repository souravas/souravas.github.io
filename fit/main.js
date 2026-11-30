const checkboxes = document.querySelectorAll('.checklist input');
const storagePrefix = 'fit-workout-';
let previousDay;
let resetTimer;

function migrateJumpRope() {
  const oldKey = storagePrefix + 'jump-rope';
  const today = new Date().toDateString();
  try {
    if (localStorage.getItem(oldKey) !== today) return;
    for (const checkbox of document.querySelectorAll('.rope-sets input')) {
      localStorage.setItem(storagePrefix + checkbox.name, today);
    }
    localStorage.removeItem(oldKey);
  } catch {
    // Existing progress can only be carried over when storage is available.
  }
}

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

migrateJumpRope();
restoreChecklist();
window.addEventListener('pageshow', restoreChecklist);
window.addEventListener('focus', restoreChecklist);
document.addEventListener('visibilitychange', restoreChecklist);
window.addEventListener('storage', ({ key }) => {
  if (key === null || key.startsWith(storagePrefix)) restoreChecklist();
});
