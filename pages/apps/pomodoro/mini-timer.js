import { notice } from '../../../shared/components/notice.js'

// The original tab owns the clock and its alarms. This window only mirrors it.
let mini
let display
export async function openMini(toggle, extend) {
  if (mini && !mini.closed) {
    mini.focus()
    return
  }
  try {
    const floating = window.documentPictureInPicture
    mini = floating
      ? await floating.requestWindow({ width: 300, height: 180 })
      : window.open('', '_blank', 'popup,width=300,height=180')
    if (!mini) throw new Error('Popup blocked')
    const doc = mini.document
    doc.title = 'Pomodoro'
    const text = (tag, label = '') => Object.assign(doc.createElement(tag), { textContent: label })
    const mode = text('div'),
      time = text('strong'),
      action = text('button'),
      more = text('button', '+5 min')
    action.onclick = toggle
    more.onclick = extend
    const controls = text('div')
    controls.append(action, more)
    doc.body.append(mode, time, controls)
    const theme = getComputedStyle(document.documentElement)
    Object.assign(doc.body.style, {
      margin: '0',
      display: 'grid',
      minHeight: '100vh',
      placeContent: 'center',
      gap: '6px',
      textAlign: 'center',
      font: '16px system-ui',
      background: theme.getPropertyValue('--bg'),
      color: theme.getPropertyValue('--text'),
    })
    Object.assign(time.style, { fontSize: 'min(22vw,36vh)', fontVariantNumeric: 'tabular-nums' })
    for (const button of [action, more])
      Object.assign(button.style, {
        font: 'inherit',
        minHeight: '44px',
        margin: '0 4px',
        padding: '0 14px',
        cursor: 'pointer',
        borderRadius: '12px',
        border: 'none',
        background: theme.getPropertyValue('--soft'),
        color: 'inherit',
      })
    display = { mode, time, action, more }
    mini.addEventListener(
      'pagehide',
      () => {
        mini = display = null
      },
      { once: true },
    )
  } catch {
    notice('Allow a pop-up to open the floating timer.')
  }
}
export function updateMini(label, shown, action) {
  if (!display || !mini || mini.closed) return
  if (display.time.textContent !== shown) display.time.textContent = shown
  if (display.mode.textContent !== label) display.mode.textContent = label
  if (display.action.textContent !== action) display.action.textContent = action
  display.more.disabled = document.getElementById('more').disabled
}
addEventListener('pagehide', () => mini?.close())
