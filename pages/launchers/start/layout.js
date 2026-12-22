import { readSettings, saveSettings } from "../../../shared/appearance/appearance.js";

const key = "keypad";
const prefs = readSettings(key);
const restorers = [];
const panel = document.createElement("details");
panel.className = "key-layout";
panel.innerHTML = `<summary>Keypad layout</summary>
  <label><input type="checkbox" name="brand"> Color icons</label>
  <label><input type="checkbox" name="dense"> Compact keys</label>
  <p>Move keys within each group</p>`;
document.querySelector("#settings .appearance").before(panel);

for (const input of panel.querySelectorAll("input")) {
  input.checked = prefs[input.name] === true;
  function apply() {
    document.body.classList.toggle(input.name, input.checked);
  }
  apply();
  restorers.push(next => {
    input.checked = next[input.name] === true;
    apply();
  });
  input.onchange = () => {
    apply();
    saveSettings(key, { [input.name]: input.checked });
  };
}

const colors = ["#4388ff","#9887ff","#51beb2","#f37448","#b48afb","#3694ee","#ea9b44","#ef544f",
  "#ff9255","#4e94fc","#23b49f","#ad65ff","#ff4343","#eb6257","#80b947","#5598f9","#ec9365","#76a3ed"];
let index = 0;
for (const group of document.querySelectorAll(".group")) {
  const title = group.querySelector("h2").textContent;
  const list = group.querySelector("ul");
  const items = [...list.children];
  const name = item => item.querySelector(".name").textContent.trim();
  for (const item of items) item.style.setProperty("--brand", colors[index++]);
  const original = items.slice();
  function restore(next) {
    const order = Array.isArray(next[title]) ? [...next[title]] : [];
    for (const item of original) if (!order.includes(name(item))) order.push(name(item));
    items.sort((a,b) => order.indexOf(name(a)) - order.indexOf(name(b)));
    list.append(...items);
    group.dispatchEvent(new Event("keyorder"));
    render();
  }
  const editor = document.createElement("div");
  panel.append(Object.assign(document.createElement("strong"), { textContent: title }), editor);
  function render() {
    editor.replaceChildren();
    items.forEach((item, i) => {
      const row = document.createElement("div");
      row.textContent = name(item);
      for (const direction of [-1, 1]) {
        const button = document.createElement("button");
        button.className = "tool";
        button.textContent = direction < 0 ? "↑" : "↓";
        button.setAttribute("aria-label", "Move " + name(item) + (direction < 0 ? " up" : " down"));
        button.disabled = !items[i + direction];
        button.onclick = () => {
          items.splice(i, 1);
          items.splice(i + direction, 0, item);
          list.append(...items);
          group.dispatchEvent(new Event("keyorder"));
          saveSettings(key, { [title]: items.map(name) });
          render();
          const moved = editor.children[i + direction];
          const sameDirection = moved.children[direction === -1 ? 0 : 1];
          (sameDirection.disabled ? moved.querySelector("button:enabled") : sameDirection).focus();
        };
        row.append(button);
      }
      editor.append(row);
    });
  }
  restorers.push(restore);
  restore(prefs);
}

function sync() {
  const next = readSettings(key);
  for (const restore of restorers) restore(next);
}
addEventListener("storage", e => { if (!e.key || e.key === key) sync(); });
addEventListener("pageshow", e => { if (e.persisted) sync(); });
