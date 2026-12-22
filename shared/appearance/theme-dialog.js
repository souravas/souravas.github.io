import { initAppearance } from "./theme-picker.js";

const sheet = document.getElementById("settings");
const open = document.getElementById("open-settings");
sheet.innerHTML = `<header class="settings-head">
  <h2 id="settings-title">Settings</h2>
  <button class="settings-chip" type="button" autofocus>Close</button>
</header><div class="appearance"></div>`;
const appearance = initAppearance(sheet.querySelector(".appearance"));

if (typeof sheet.showModal === "function") {
  open.hidden = false;
  open.addEventListener("click", () => {
    appearance.showControls();
    sheet.showModal();
  });
  sheet.querySelector("button").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (event) => {
    if (event.target !== sheet) return;
    const { top, right, bottom, left } = sheet.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      sheet.close();
    }
  });
}
