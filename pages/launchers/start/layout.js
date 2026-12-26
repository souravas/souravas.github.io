import { readSettings, saveSettings } from '../../../shared/appearance/appearance.js'

const key = 'keypad'
const prefs = readSettings(key)
const restorers = []
const panel = document.createElement('details')
panel.className = 'key-layout'
panel.innerHTML = `<summary>Keypad layout</summary>
  <label><input type="checkbox" name="brand"> Color icons</label>
  <label><input type="checkbox" name="dense"> Compact keys</label>
  <p>Move keys within each group</p>`
document.querySelector('#settings .appearance').before(panel)

for (const input of panel.querySelectorAll('input')) {
  // Icons have their theme's colours until turned off. The class turns them
  // off, so the usual page needs no script to show them.
  const color = input.name === 'brand'
  function apply(saved) {
    input.checked = color ? saved.brand !== false : saved[input.name] === true
    document.body.classList.toggle(color ? 'plain-icons' : input.name, input.checked !== color)
  }
  apply(prefs)
  restorers.push(apply)
  input.onchange = () => {
    const change = { [input.name]: input.checked }
    apply(change)
    saveSettings(key, change)
  }
}

for (const group of document.querySelectorAll('.group')) {
  const title = group.querySelector('h2').textContent
  const list = group.querySelector('ul')
  const items = [...list.children]
  const name = item => item.querySelector('.name').textContent.trim()
  const original = items.slice()
  function restore(next) {
    const order = Array.isArray(next[title]) ? [...next[title]] : []
    for (const item of original) if (!order.includes(name(item))) order.push(name(item))
    items.sort((a, b) => order.indexOf(name(a)) - order.indexOf(name(b)))
    list.append(...items)
    group.dispatchEvent(new Event('keyorder'))
    render()
  }
  const editor = document.createElement('div')
  panel.append(Object.assign(document.createElement('strong'), { textContent: title }), editor)
  function render() {
    editor.replaceChildren()
    items.forEach((item, i) => {
      const row = document.createElement('div')
      row.textContent = name(item)
      for (const direction of [-1, 1]) {
        const button = document.createElement('button')
        button.className = 'tool'
        button.textContent = direction < 0 ? '↑' : '↓'
        button.setAttribute('aria-label', 'Move ' + name(item) + (direction < 0 ? ' up' : ' down'))
        button.disabled = !items[i + direction]
        button.onclick = () => {
          items.splice(i, 1)
          items.splice(i + direction, 0, item)
          list.append(...items)
          group.dispatchEvent(new Event('keyorder'))
          saveSettings(key, { [title]: items.map(name) })
          render()
          const moved = editor.children[i + direction]
          const sameDirection = moved.children[direction === -1 ? 0 : 1]
          ;(sameDirection.disabled ? moved.querySelector('button:enabled') : sameDirection).focus()
        }
        row.append(button)
      }
      editor.append(row)
    })
  }
  restorers.push(restore)
  restore(prefs)
}

function sync() {
  const next = readSettings(key)
  for (const restore of restorers) restore(next)
}
addEventListener('storage', e => {
  if (!e.key || e.key === key) sync()
})
addEventListener('pageshow', e => {
  if (e.persisted) sync()
})
