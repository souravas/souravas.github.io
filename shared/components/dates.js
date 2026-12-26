// Days by the local calendar, so each turns at midnight wherever you are and
// a clock change never drops or repeats one.

// "2026-12-26"
export const localDate = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')

// The same day as a number, for counting between two.
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / 86_400_000)
