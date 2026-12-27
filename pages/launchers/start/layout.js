import { readJSON, mergeSettings } from '../../../shared/components/storage.js'

const key = 'keypad'
const prefs = readJSON(key)
const restorers = []
const panel = document.createElement('details')
panel.className = 'key-layout'
panel.innerHTML = `<summary>Keypad layout</summary>
  <label><input type="checkbox" name="brand"> Color icons</label>
  <label><input type="checkbox" name="dense"> Compact keys</label>
  <p>Drag keys or use the arrows to reorder each group.</p>`
document.querySelector('#settings .appearance').before(panel)

for (const input of panel.querySelectorAll('input')) {
  function apply(saved) {
    input.checked = saved[input.name] === true
    document.body.classList.toggle(input.name, input.checked)
  }
  apply(prefs)
  restorers.push(apply)
  input.onchange = () => {
    const change = { [input.name]: input.checked }
    apply(change)
    mergeSettings(key, change)
  }
}

for (const group of document.querySelectorAll('.group')) {
  const title = group.querySelector('h2').textContent
  const list = group.querySelector('ul')
  const items = [...list.children]
  const name = item => item.querySelector('.name').textContent.trim()
  // index.html has already put the keys in the saved order.
  const original = [...items].sort((a, b) => a.dataset.place - b.dataset.place)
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
  function move(from, to) {
    items.splice(to, 0, ...items.splice(from, 1))
    list.append(...items)
    group.dispatchEvent(new Event('keyorder'))
    mergeSettings(key, { [title]: items.map(name) })
    render()
  }
  function render() {
    editor.replaceChildren()
    items.forEach((item, i) => {
      const row = document.createElement('div')
      row.textContent = name(item)
      row.draggable = true
      row.ondragstart = e => {
        e.dataTransfer.setData('application/x-keypad-' + title.toLowerCase(), String(i))
        e.dataTransfer.effectAllowed = 'move'
      }
      row.ondragover = e => {
        if (e.dataTransfer.types.includes('application/x-keypad-' + title.toLowerCase())) {
          e.preventDefault()
          row.classList.add('drag-over')
        }
      }
      row.ondragleave = () => row.classList.remove('drag-over')
      row.ondrop = e => {
        e.preventDefault()
        row.classList.remove('drag-over')
        const from = e.dataTransfer.getData('application/x-keypad-' + title.toLowerCase())
        if (!/^[0-5]$/.test(from)) return
        move(Number(from), i)
      }
      for (const direction of [-1, 1]) {
        const button = document.createElement('button')
        button.className = 'tool'
        button.textContent = direction < 0 ? '↑' : '↓'
        button.setAttribute('aria-label', 'Move ' + name(item) + (direction < 0 ? ' up' : ' down'))
        button.disabled = !items[i + direction]
        button.onclick = () => {
          move(i, i + direction)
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
  const next = readJSON(key)
  for (const restore of restorers) restore(next)
}
addEventListener('storage', e => {
  if (!e.key || e.key === key) sync()
})
addEventListener('pageshow', e => {
  if (e.persisted) sync()
})
