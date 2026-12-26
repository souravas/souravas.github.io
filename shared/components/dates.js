// Days by the local calendar, so each turns at midnight wherever you are and
// a clock change never drops or repeats one.

// "2026-12-26"
export const localDate = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
