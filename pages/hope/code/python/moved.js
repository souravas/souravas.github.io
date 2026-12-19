// The reference was /code/ until December 2026, when /code became its
// hub. Its pins and highlights were saved under that path (reading-tools.js
// keys them by it), so carry them over once, before the reader reads them:
// main.js imports this first.
const from = "reader:/code";
const to = "reader:/code/python";
try {
  const saved = localStorage.getItem(from);
  if (saved !== null && localStorage.getItem(to) === null) localStorage.setItem(to, saved);
  localStorage.removeItem(from);
} catch {}
