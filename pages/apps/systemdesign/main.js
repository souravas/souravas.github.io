import "../../../shared/theme-dialog.js";
import "../../../shared/document-reader.js";
import "./offline.js";

const diagramObserver = new ResizeObserver((entries) => {
  for (const { target: view } of entries) {
    const hint = view.previousElementSibling;
    hint.hidden = view.scrollWidth <= view.clientWidth;
  }
});

for (const view of document.querySelectorAll(".diagram-view")) {
  diagramObserver.observe(view);
}
