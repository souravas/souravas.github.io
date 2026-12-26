import { readJSON, mergeSettings } from '../components/storage.js'
export function listeningControls(tools) {
  const recordings = [...document.querySelectorAll('audio')]
  if (recordings.length) {
    const controls = document.createElement('div')
    controls.className = 'read-options'
    controls.innerHTML =
      '<label>Playback <select class="tool"><option value="0.6">0.6×</option><option value="0.8">0.8×</option><option value="1">1×</option><option value="1.25">1.25×</option></select></label><label><input type="checkbox"> Repeat recordings</label>'
    tools.querySelector('.read-options').after(controls)
    const speed = controls.querySelector('select'),
      loop = controls.querySelector('input')
    const prefs = readJSON('listening-v1')
    speed.value = [0.6, 0.8, 1, 1.25].includes(prefs.rate) ? String(prefs.rate) : '1'
    loop.checked = prefs.repeat === true
    function apply() {
      for (const audio of recordings) {
        audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value)
        audio.loop = loop.checked
      }
    }
    apply()
    controls.onchange = () => {
      apply()
      mergeSettings('listening-v1', { rate: Number(speed.value), repeat: loop.checked })
    }
    for (const current of recordings)
      current.onplay = () => {
        for (const audio of recordings) if (audio !== current && !audio.paused) audio.pause()
      }
  }
}
