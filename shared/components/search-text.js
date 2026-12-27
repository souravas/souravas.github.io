// Text as a search compares it: without case, accents, apostrophes or
// punctuation, so "dont" finds "Don’t".
export const normalize = text =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\p{M}'’]/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
