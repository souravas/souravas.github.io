// /pomodoro's sounds, all made on the spot with Web Audio, so there is
// nothing to download: a wind-up when a timer starts, a chime when one
// ends, and the sounds that can play while you focus.
//
// A page may only make sound after a tap or a key. unlock() opens the
// audio on one; until then everything here stays quiet.

let ctx = null

export const unlock = () => {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  } catch {}
}

const open = () => ctx != null && ctx.state === 'running'

// Whether this tab can make a sound right now.
export const ready = open

// A volume of 0–100, heard as roughly even steps.
const level = volume => (Math.max(0, Math.min(100, volume)) / 100) ** 2

// The chime's notes are written at a quiet level, so that several at once
// never clip; this brings them close to full scale at volume 100.
const GAIN = 2.5

// ---------- When a timer ends ----------

// One note: an oscillator through its own swell and fade.
const note = (out, t, freq) => {
  const attack = 0.01
  const decay = 1.2
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  osc.frequency.value = freq
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(0.3, t + attack)
  env.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  osc.connect(env).connect(out)
  osc.start(t)
  osc.stop(t + attack + decay + 0.05)
}

let ringing = null

// Plays what `make` schedules at `volume`, cutting short one still
// sounding. `now` says the call comes from a tap or a key, so audio the
// browser is still opening plays once it is open; a chime on its own never
// waits, or it could ring long after its time.
const play = (make, volume, now) => {
  stop()
  if (ctx == null || !(open() || (now && ctx.state === 'suspended'))) return
  const out = ctx.createGain()
  out.gain.value = level(volume) * GAIN
  out.connect(ctx.destination)
  const length = make(out, ctx.currentTime + 0.03)
  ringing = out
  setTimeout(
    () => {
      if (ringing === out) ringing = null
    },
    (length + 2) * 1000,
  )
}

// Rings the chime at `volume`. It falls to a rest and rises to work. A
// preview, picked with a tap, rings once; a timer's end, twice.
export const chime = (to, volume, rounds = 2) => {
  const notes = to === 'rest' ? [784, 659, 523] : [523, 659, 784]
  const make = (out, t) => {
    for (let r = 0; r < rounds; r++) notes.forEach((f, i) => note(out, t + r * 1.6 + i * 0.22, f))
    return rounds * 1.6
  }
  play(make, volume, rounds === 1)
}

export const stop = () => {
  if (!ringing) return
  const out = ringing
  ringing = null
  out.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
  setTimeout(() => out.disconnect(), 300)
}

// ---------- When a timer starts ----------
// Shorter and softer than the chime (measured at volume 100: peaks a little
// under half of full scale, where the chime comes close to it): a sign the
// time is running, made on Start or Resume, never when a break starts on
// its own (the chime has just rung).

let noise = null

// A click: a burst of noise through a band, gone in a few milliseconds.
const snap = (out, t, freq, peak) => {
  const decay = 0.014
  if (!noise) {
    noise = ctx.createBuffer(1, Math.round(0.06 * ctx.sampleRate), ctx.sampleRate)
    const x = noise.getChannelData(0)
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1
  }
  const src = ctx.createBufferSource()
  src.buffer = noise
  const band = ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = freq
  band.Q.value = 3
  const env = ctx.createGain()
  env.gain.setValueAtTime(peak, t)
  env.gain.exponentialRampToValueAtTime(0.0001, t + decay)
  src.connect(band).connect(env).connect(out)
  src.start(t)
  src.stop(t + decay + 0.01)
}

// A kitchen timer wound up: its ratchet, over two turns of the knob. Played
// from a tap or a key.
export const windUp = volume => {
  const make = (out, t) => {
    let s = t
    for (let turn = 0; turn < 2; turn++) {
      for (let i = 0; i < 7; i++) {
        snap(out, s, 2700 + Math.random() * 700, 0.7 + Math.random() * 0.25)
        s += 0.03 + Math.random() * 0.01
      }
      s += 0.13
    }
    return s - t
  }
  play(make, volume, true)
}

// ---------- While you focus ----------
// Each is a buffer that loops: a tick and a tock a second apart, or a
// few seconds of noise whose end is faded into its start (`blend`
// seconds of it), so the loop never clicks. Made once, the first time
// it is played.

const buffers = {}

const loop = (seconds, fill, blend = 0.25) => {
  const rate = ctx.sampleRate
  const length = Math.round(seconds * rate)
  const fade = Math.round(blend * rate)
  const x = new Float32Array(length + fade)
  fill(x, rate)
  let peak = 0
  for (const v of x) peak = Math.max(peak, Math.abs(v))
  const scale = peak > 0 ? 0.9 / peak : 0
  const buffer = ctx.createBuffer(1, length, rate)
  const out = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) out[i] = x[i] * scale
  // The loop's first moments blend from what would have come after its
  // end into its own start, so the end runs on into the start.
  for (let i = 0; i < fade; i++) {
    const w = Math.sin((Math.PI / 2) * (i / fade))
    out[i] = (x[i] * w + x[length + i] * Math.cos((Math.PI / 2) * (i / fade))) * scale
  }
  return buffer
}

// Their gains even out how loud they sound, with the noises' peaks
// normalised to 0.9 so none clips at volume 100.
const AMBIENTS = {
  // A tick on each second the clock shows, and a lower tock between.
  clock: {
    gain: 1.1,
    make: () =>
      loop(
        2,
        (x, rate) => {
          for (const [at, freq] of [
            [0, 2600],
            [1, 1900],
          ]) {
            const start = Math.round(at * rate)
            for (let j = 0; j < 0.04 * rate; j++) {
              const t = j / rate
              const v = (Math.sin(2 * Math.PI * freq * t) * 0.6 + (Math.random() * 2 - 1) * 0.4) * Math.exp(-t / 0.004)
              x[start + j] += v
            }
          }
        },
        0,
      ),
  },
  // Deep and soft, like a distant waterfall.
  brown: {
    gain: 0.8,
    make: () =>
      loop(8, x => {
        let b = 0
        for (let i = 0; i < x.length; i++) {
          b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02
          x[i] = b
        }
      }),
  },
  // Brighter, like steady rain.
  pink: {
    gain: 0.6,
    make: () =>
      loop(8, x => {
        let b0 = 0
        let b1 = 0
        let b2 = 0
        for (let i = 0; i < x.length; i++) {
          const w = Math.random() * 2 - 1
          b0 = 0.99765 * b0 + w * 0.099046
          b1 = 0.963 * b1 + w * 0.2965164
          b2 = 0.57 * b2 + w * 1.0526913
          x[i] = b0 + b1 + b2 + w * 0.1848
        }
      }),
  },
}

export const AMBIENT_NAMES = Object.keys(AMBIENTS)

let bed = null

// Plays the sound `name` at `volume`, fading in, after `delay` seconds
// (so the clock can tick on the second). The one already playing just
// takes the new volume.
export const playAmbient = (name, volume, delay = 0) => {
  if (!AMBIENTS[name] || !open()) return
  if (bed?.name === name) {
    setAmbientVolume(volume)
    return
  }
  stopAmbient()
  buffers[name] ??= AMBIENTS[name].make()
  const src = ctx.createBufferSource()
  src.buffer = buffers[name]
  src.loop = true
  const gain = ctx.createGain()
  const t = ctx.currentTime + delay
  gain.gain.setValueAtTime(0, ctx.currentTime)
  gain.gain.setTargetAtTime(level(volume) * AMBIENTS[name].gain, t, 0.25)
  src.connect(gain).connect(ctx.destination)
  src.start(t)
  bed = { name, src, gain }
}

export const setAmbientVolume = volume => {
  if (!bed) return
  bed.gain.gain.setTargetAtTime(level(volume) * AMBIENTS[bed.name].gain, ctx.currentTime, 0.05)
}

export const stopAmbient = () => {
  if (!bed) return
  const { src, gain } = bed
  bed = null
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setTargetAtTime(0, t, 0.12)
  src.stop(t + 0.8)
}
