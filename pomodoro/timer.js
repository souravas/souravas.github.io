const MINUTE = 60_000

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Catch up from the saved deadline. After a long absence, leave the next
// timer ready for Start. A short delay still uses the original deadline
// so it doesn't lengthen the next timer.
export const advanceTimer = (state, settings, now) => {
  let completion = null
  while (state.endsAt != null && state.endsAt <= now) {
    const end = state.endsAt
    const late = now - end > MINUTE
    completion = { mode: state.mode, late }
    let auto
    if (state.mode === 'focus') {
      const day = dayKey(new Date(end))
      if (state.day !== day) {
        state.day = day
        state.done = 0
        state.minutes = 0
        state.round = 0
      }
      state.done += 1
      state.minutes += Math.round((state.total ?? state.focus * MINUTE) / MINUTE)
      state.round += 1
      state.mode = settings.every && state.round >= settings.every ? 'long' : 'break'
      auto = settings.autoBreak
    } else {
      if (state.mode === 'long') state.round = 0
      state.mode = 'focus'
      auto = settings.autoFocus
    }
    state.left = null
    state.total = state[state.mode] * MINUTE
    state.endsAt = auto && !late ? end + state.total : null
  }
  return completion
}
