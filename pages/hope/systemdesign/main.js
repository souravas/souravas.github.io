import "../../../shared/appearance/theme-dialog.js";
import "../../../shared/reader/document-reader.js";
import "./offline.js";

const diagramObserver = new ResizeObserver((entries) => {
  requestAnimationFrame(() => {
    for (const { target: view } of entries) {
      const hint = view.previousElementSibling;
      hint.hidden = view.scrollWidth <= view.clientWidth;
    }
  });
});

for (const view of document.querySelectorAll(".diagram-view")) {
  diagramObserver.observe(view);
}


const modal = document.createElement("dialog");
modal.className = "diagram-modal";
modal.setAttribute("aria-label","Diagram viewer");
modal.innerHTML = `<header>
  <button class="tool" aria-label="Zoom out">−</button>
  <button class="tool">Fit</button>
  <button class="tool" aria-label="Zoom in">+</button>
  <button class="tool">Close</button>
</header><div class="diagram-view" tabindex="0"></div>`;
document.body.append(modal);
const canvas = modal.lastElementChild;
let width, height, scale, source;
function zoom(value) {
  const x = (canvas.scrollLeft + canvas.clientWidth / 2) / canvas.scrollWidth;
  const y = (canvas.scrollTop + canvas.clientHeight / 2) / canvas.scrollHeight;
  scale = Math.max(.01, Math.min(5, value));
  const svg = canvas.firstElementChild;
  svg.style.width = width * scale + "px";
  svg.style.height = height * scale + "px";
  canvas.scrollLeft = x * canvas.scrollWidth - canvas.clientWidth / 2;
  canvas.scrollTop = y * canvas.scrollHeight - canvas.clientHeight / 2;
  reset.textContent = "Fit · " + Math.round(scale * 100) + "%";
}
function fit() {
  zoom(Math.min((canvas.clientWidth - 8)/width, (canvas.clientHeight - 8)/height, 1.6));
}
const [minus, reset, plus, close] = modal.querySelectorAll("button");
modal.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === "+" || event.key === "=") zoom(scale * 1.35);
  else if (event.key === "-") zoom(scale / 1.35);
  else if (event.key === "0") fit();
  else return;
  event.preventDefault();
});
canvas.setAttribute("aria-label", "Diagram. Use plus and minus to zoom, zero to fit and arrow keys to pan.");
minus.onclick = () => zoom(scale / 1.35);
plus.onclick = () => zoom(scale * 1.35);
reset.onclick = fit;
close.onclick = () => modal.close();
modal.onclose = () => {
  const svg = canvas.firstElementChild;
  svg.style.removeProperty("width");
  svg.style.removeProperty("height");
  source.append(svg);
  source.style.removeProperty("height");
};
addEventListener("resize", () => { if (modal.open) fit(); });
canvas.onpointerdown = e => {
  if (e.pointerType !== "mouse" || e.button) return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = event => canvas.scrollBy(-event.movementX, -event.movementY);
};
canvas.onlostpointercapture = () => { canvas.onpointermove = null; };
for (const view of document.querySelectorAll("figure .diagram-view")) {
  const button = document.createElement("button");
  button.className = "tool expand";
  button.textContent = "Expand diagram ↗";
  button.setAttribute("aria-haspopup", "dialog");
  view.previousElementSibling.before(button);
  button.onclick = () => {
    source = view;
    const svg = view.querySelector("svg");
    width = Number(svg.getAttribute("width"));
    height = Number(svg.getAttribute("height"));
    view.style.height = view.offsetHeight + 'px';
    canvas.append(svg);
    modal.showModal();
    canvas.focus();
    fit();
  };
}
for (const paragraph of document.querySelectorAll(".sec p")) {
  if (/^(example|scenario|walkthrough|for example)\b/i.test(paragraph.textContent.trim())) paragraph.classList.add("example");
}
